"""FastAPI service wrapping the Phase 2 pipeline (docs/04_ROADMAP.md, Phase 9).

CPU-only, single global model instance loaded once at startup -- the same
design constraint `scripts/predict.py` and `load_grader` already state
explicitly: a district server is not assumed to have a GPU. This is a
research prototype, not a medical device (docs/01_PROJECT_ANALYSIS.md §11);
every response carries that disclaimer rather than only the PDF report doing so.

Run locally:
    uvicorn drdetect.serve.api:app --host 0.0.0.0 --port 8000

Configuration is via environment variables (not CLI flags) because this is
meant to run inside a container (Dockerfile) where env vars are the natural
knob, not argv:
    DRDETECT_CHECKPOINT     path to the grading checkpoint
                            (defaults to models/checkpoints/best.ckpt if unset)
    DRDETECT_BACKBONE       default: efficientnet_b0
    DRDETECT_LOSS           default: ce
    DRDETECT_SIZE           default: 512
    DRDETECT_CORS_ORIGINS   comma-separated allowed origins
                            (default: http://localhost:5173,http://127.0.0.1:5173)
    DRDETECT_MAX_UPLOAD_MB  maximum accepted upload size in MiB (default: 20)
"""

from __future__ import annotations

import base64
import io
import os
import re
import tempfile
import uuid
from contextlib import asynccontextmanager
from datetime import UTC, datetime
from pathlib import Path
from typing import Any

import cv2
import numpy as np
from fastapi import FastAPI, File, Form, HTTPException, Request, Response, UploadFile
from fastapi.concurrency import run_in_threadpool
from fastapi.middleware.cors import CORSMiddleware
from PIL import Image
from pydantic import BaseModel

from drdetect.calibration.temperature import load_temperature
from drdetect.grading.module import CLASS_NAMES
from drdetect.serve.pipeline import PredictionResult, load_grader, run_pipeline
from drdetect.serve.report import build_report_pdf

NOT_A_MEDICAL_DEVICE = (
    "Research prototype only. NOT a medical device and NOT a substitute for "
    "clinical judgement. Every result requires confirmation by a qualified "
    "ophthalmologist before any care decision is made."
)

DEFAULT_CHECKPOINT_PATH = (
    Path(__file__).resolve().parents[3] / "models" / "checkpoints" / "best.ckpt"
)
DEFAULT_CORS_ORIGINS = ["http://localhost:5173", "http://127.0.0.1:5173"]
ALLOWED_EXTENSIONS = {".jpg", ".jpeg", ".png"}
ALLOWED_CONTENT_TYPES = {"image/jpeg", "image/jpg", "image/png", "application/octet-stream"}
DEFAULT_MAX_UPLOAD_MB = 20
_UPLOAD_CHUNK_BYTES = 64 * 1024

SEVERITY_DESCRIPTIONS = {
    0: "No apparent diabetic retinopathy.",
    1: "Mild non-proliferative diabetic retinopathy.",
    2: "Moderate non-proliferative diabetic retinopathy.",
    3: "Severe non-proliferative diabetic retinopathy.",
    4: "Proliferative diabetic retinopathy.",
}

_state: dict[str, Any] = {}


def _get_cors_origins() -> list[str]:
    raw = os.environ.get("DRDETECT_CORS_ORIGINS")
    if not raw:
        return list(DEFAULT_CORS_ORIGINS)
    origins = [o.strip() for o in raw.split(",") if o.strip() and o.strip() != "*"]
    return origins or list(DEFAULT_CORS_ORIGINS)


def _get_max_upload_bytes() -> int:
    raw = os.environ.get("DRDETECT_MAX_UPLOAD_MB")
    mb = int(raw) if raw is not None else DEFAULT_MAX_UPLOAD_MB
    return max(1, mb) * 1024 * 1024


def _resolve_checkpoint_path() -> Path:
    if "DRDETECT_CHECKPOINT" in os.environ:
        raw = os.environ["DRDETECT_CHECKPOINT"]
        path = Path(raw) if raw else Path("")
        if not raw or not path.is_file():
            raise RuntimeError(
                "DRDETECT_CHECKPOINT env var must point to an existing checkpoint file. "
                f"Got: {raw!r}"
            )
        return path

    if DEFAULT_CHECKPOINT_PATH.is_file():
        return DEFAULT_CHECKPOINT_PATH

    raise RuntimeError(
        "No checkpoint found. Set DRDETECT_CHECKPOINT or place a checkpoint at "
        f"{DEFAULT_CHECKPOINT_PATH}"
    )


@asynccontextmanager
async def lifespan(app: FastAPI):
    checkpoint_path = _resolve_checkpoint_path()
    backbone = os.environ.get("DRDETECT_BACKBONE", "efficientnet_b0")
    loss_name = os.environ.get("DRDETECT_LOSS", "ce")
    size = int(os.environ.get("DRDETECT_SIZE", "512"))

    model = load_grader(checkpoint_path, backbone=backbone, loss_name=loss_name, device="cpu")
    temperature = load_temperature(checkpoint_path)

    _state["size"] = size
    _state["backbone"] = backbone
    _state["loss_name"] = loss_name
    _state["checkpoint_name"] = checkpoint_path.name
    _state["model"] = model
    _state["temperature"] = temperature
    yield
    _state.clear()


app = FastAPI(
    title="drdetect: DR screening API",
    description=NOT_A_MEDICAL_DEVICE,
    version="0.2.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=_get_cors_origins(),
    allow_credentials=False,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["*"],
)


class QualityMetricsResponse(BaseModel):
    sharpness: float
    mean_brightness: float
    dark_fraction: float
    bright_fraction: float
    fov_fraction: float


class HealthResponse(BaseModel):
    status: str
    model_loaded: bool
    checkpoint: str | None = None
    backbone: str | None = None
    loss: str | None = None
    input_size: int | None = None
    calibrated: bool = False
    disclaimer: str = NOT_A_MEDICAL_DEVICE


class GradeResponse(BaseModel):
    prediction_id: str
    timestamp: str
    usable: bool
    quality_metrics: QualityMetricsResponse
    quality_reasons: list[str]
    grade: int | None = None
    grade_name: str | None = None
    severity_description: str | None = None
    referable: bool | None = None
    confidence: float | None = None
    calibrated: bool = False
    class_probs: list[float] | None = None
    class_probabilities: dict[str, float] | None = None
    preprocessed_image: str | None = None
    cam_overlay: str | None = None
    disclaimer: str = NOT_A_MEDICAL_DEVICE


def _validate_upload_metadata(image: UploadFile) -> None:
    if image.filename:
        ext = Path(image.filename).suffix.lower()
        if ext and ext not in ALLOWED_EXTENSIONS:
            raise HTTPException(
                status_code=415,
                detail="Unsupported file type. Please upload a JPG, JPEG, or PNG image.",
            )
    if image.content_type:
        ctype = image.content_type.split(";")[0].strip().lower()
        if ctype not in ALLOWED_CONTENT_TYPES:
            raise HTTPException(
                status_code=415,
                detail=f"Unsupported content type {ctype!r}. Only JPG, JPEG, and PNG are allowed.",
            )


def _is_jpeg_or_png_bytes(raw_bytes: bytes) -> bool:
    return raw_bytes.startswith(b"\x89PNG\r\n\x1a\n") or raw_bytes.startswith(b"\xff\xd8\xff")


async def _read_upload_limited(image: UploadFile, max_bytes: int) -> bytes:
    chunks: list[bytes] = []
    total = 0
    while True:
        chunk = await image.read(_UPLOAD_CHUNK_BYTES)
        if not chunk:
            break
        total += len(chunk)
        if total > max_bytes:
            raise HTTPException(
                status_code=413,
                detail=f"Uploaded image exceeds maximum allowed size of {max_bytes // (1024 * 1024)} MB.",
            )
        chunks.append(chunk)
    raw_bytes = b"".join(chunks)
    if not raw_bytes:
        raise HTTPException(status_code=400, detail="Uploaded file is empty.")
    return raw_bytes


def _decode_rgb_image(raw_bytes: bytes) -> np.ndarray:
    if not _is_jpeg_or_png_bytes(raw_bytes):
        raise HTTPException(
            status_code=400,
            detail="Could not decode image: file bytes are not a valid JPG or PNG image.",
        )
    arr = np.frombuffer(raw_bytes, dtype=np.uint8)
    bgr = cv2.imdecode(arr, cv2.IMREAD_COLOR)
    if bgr is None or bgr.size == 0 or bgr.ndim != 3:
        raise HTTPException(status_code=400, detail="Could not decode image.")
    return cv2.cvtColor(bgr, cv2.COLOR_BGR2RGB)


def _encode_png_data_url(rgb_array: np.ndarray) -> str:
    pil_img = Image.fromarray(rgb_array.astype(np.uint8))
    buf = io.BytesIO()
    pil_img.save(buf, format="PNG")
    encoded = base64.b64encode(buf.getvalue()).decode("ascii")
    return f"data:image/png;base64,{encoded}"


def _run_inference_sync(
    raw_bytes: bytes,
    model: Any,
    loss_name: str,
    size: int,
    temperature: float,
    skip_quality_gate: bool,
) -> PredictionResult:
    rgb = _decode_rgb_image(raw_bytes)
    return run_pipeline(
        rgb,
        model,
        loss_name=loss_name,
        size=size,
        device="cpu",
        skip_quality_gate=skip_quality_gate,
        temperature=temperature,
    )


def _build_grade_response_sync(
    raw_bytes: bytes,
    model: Any,
    loss_name: str,
    size: int,
    temperature: float,
    skip_quality_gate: bool,
) -> GradeResponse:
    result = _run_inference_sync(
        raw_bytes,
        model=model,
        loss_name=loss_name,
        size=size,
        temperature=temperature,
        skip_quality_gate=skip_quality_gate,
    )

    q = result.quality
    quality_metrics = QualityMetricsResponse(
        sharpness=q.sharpness,
        mean_brightness=q.mean_brightness,
        dark_fraction=q.dark_fraction,
        bright_fraction=q.bright_fraction,
        fov_fraction=q.fov_fraction,
    )

    class_probabilities = None
    if result.class_probs is not None:
        class_probabilities = {
            CLASS_NAMES[i]: float(prob) for i, prob in enumerate(result.class_probs)
        }

    preprocessed_data_url = (
        _encode_png_data_url(result.preprocessed) if result.preprocessed is not None else None
    )
    cam_data_url = (
        _encode_png_data_url(result.cam_overlay) if result.cam_overlay is not None else None
    )

    severity_description = (
        SEVERITY_DESCRIPTIONS.get(result.grade) if result.grade is not None else None
    )

    return GradeResponse(
        prediction_id=str(uuid.uuid4()),
        timestamp=datetime.now(UTC).isoformat(),
        usable=q.usable,
        quality_metrics=quality_metrics,
        quality_reasons=q.reasons,
        grade=result.grade,
        grade_name=result.grade_name,
        severity_description=severity_description,
        referable=result.referable,
        confidence=result.confidence,
        calibrated=result.calibrated,
        class_probs=result.class_probs,
        class_probabilities=class_probabilities,
        preprocessed_image=preprocessed_data_url,
        cam_overlay=cam_data_url,
    )


def _generate_pdf_sync(
    raw_bytes: bytes,
    image_name: str,
    model: Any,
    loss_name: str,
    size: int,
    temperature: float,
    checkpoint_name: str,
    skip_quality_gate: bool,
) -> bytes:
    result = _run_inference_sync(
        raw_bytes,
        model=model,
        loss_name=loss_name,
        size=size,
        temperature=temperature,
        skip_quality_gate=skip_quality_gate,
    )
    with tempfile.TemporaryDirectory() as tmp_dir:
        out_path = Path(tmp_dir) / "report.pdf"
        build_report_pdf(result, image_name, out_path, checkpoint_name=checkpoint_name)
        return out_path.read_bytes()


def _safe_report_filename(original_name: str | None) -> str:
    stem = Path(original_name or "fundus_image").stem
    cleaned = re.sub(r"[^A-Za-z0-9._-]+", "_", stem).strip("._-") or "fundus_image"
    return f"{cleaned}_screening_report.pdf"


def _resolve_skip_quality_gate(request: Request, form_value: bool) -> bool:
    query_val = request.query_params.get("skip_quality_gate")
    if query_val is None:
        return form_value
    return form_value or query_val.strip().lower() in {"1", "true", "yes", "on"}


@app.get("/health", response_model=HealthResponse)
def health() -> HealthResponse:
    model_loaded = "model" in _state
    temperature = _state.get("temperature", 1.0)
    return HealthResponse(
        status="ok" if model_loaded else "degraded",
        model_loaded=model_loaded,
        checkpoint=_state.get("checkpoint_name"),
        backbone=_state.get("backbone"),
        loss=_state.get("loss_name"),
        input_size=_state.get("size"),
        calibrated=bool(model_loaded and temperature != 1.0),
    )


@app.post("/grade", response_model=GradeResponse)
async def grade(
    request: Request,
    image: UploadFile = File(...),  # noqa: B008 -- FastAPI's own required-file-upload idiom
    skip_quality_gate: bool = Form(False),  # noqa: B008
) -> GradeResponse:
    if "model" not in _state:
        raise HTTPException(status_code=503, detail="Model not loaded")

    _validate_upload_metadata(image)
    raw_bytes = await _read_upload_limited(image, _get_max_upload_bytes())
    skip = _resolve_skip_quality_gate(request, skip_quality_gate)

    return await run_in_threadpool(
        _build_grade_response_sync,
        raw_bytes,
        _state["model"],
        _state["loss_name"],
        _state["size"],
        _state["temperature"],
        skip,
    )


@app.post("/report")
async def report(
    request: Request,
    image: UploadFile = File(...),  # noqa: B008
    skip_quality_gate: bool = Form(False),  # noqa: B008
) -> Response:
    if "model" not in _state:
        raise HTTPException(status_code=503, detail="Model not loaded")

    _validate_upload_metadata(image)
    raw_bytes = await _read_upload_limited(image, _get_max_upload_bytes())
    skip = _resolve_skip_quality_gate(request, skip_quality_gate)
    safe_name = Path(image.filename or "fundus_image").name
    download_name = _safe_report_filename(safe_name)

    pdf_bytes = await run_in_threadpool(
        _generate_pdf_sync,
        raw_bytes,
        safe_name,
        _state["model"],
        _state["loss_name"],
        _state["size"],
        _state["temperature"],
        _state.get("checkpoint_name", ""),
        skip,
    )

    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={"Content-Disposition": f'attachment; filename="{download_name}"'},
    )

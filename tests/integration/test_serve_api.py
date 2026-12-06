"""End-to-end tests of the FastAPI service (src/drdetect/serve/api.py).

Uses an untrained model saved to a temporary checkpoint so the API's startup
lifespan (DRDETECT_CHECKPOINT -> load_grader) and HTTP plumbing are exercised
directly. Synthetic images verify API contracts, validation, Grad-CAM/PDF
encoding, and error handling -- never real-world diagnostic accuracy.
"""

from __future__ import annotations

import base64
import io
from datetime import datetime
from pathlib import Path

import cv2
import numpy as np
import pytest
import torch
from PIL import Image

from drdetect.grading.model import build_model


@pytest.fixture
def untrained_checkpoint(tmp_path: Path) -> Path:
    model = build_model("efficientnet_b0", num_outputs=5, pretrained=False, freeze_bn=True)
    ckpt_path = tmp_path / "untrained.ckpt"
    torch.save({"state_dict": {f"model.{k}": v for k, v in model.state_dict().items()}}, ckpt_path)
    return ckpt_path


@pytest.fixture
def textured_fundus_png_bytes() -> bytes:
    rng = np.random.default_rng(0)
    img = np.zeros((600, 800, 3), dtype=np.uint8)
    yy, xx = np.ogrid[:600, :800]
    disc = (yy - 300) ** 2 + (xx - 420) ** 2 <= 280**2
    speckle = rng.integers(0, 255, size=(600, 800), dtype=np.uint8)
    for c, base in enumerate((150, 80, 60)):
        channel = np.clip(base + speckle.astype(int) - 128, 0, 255).astype(np.uint8)
        img[..., c] = np.where(disc, channel, 0)
    ok, buf = cv2.imencode(".png", cv2.cvtColor(img, cv2.COLOR_RGB2BGR))
    assert ok
    return buf.tobytes()


@pytest.fixture
def textured_fundus_jpg_bytes(textured_fundus_png_bytes: bytes) -> bytes:
    arr = np.frombuffer(textured_fundus_png_bytes, dtype=np.uint8)
    bgr = cv2.imdecode(arr, cv2.IMREAD_COLOR)
    ok, buf = cv2.imencode(".jpg", bgr)
    assert ok
    return buf.tobytes()


@pytest.fixture
def black_png_bytes() -> bytes:
    black = np.zeros((600, 800, 3), dtype=np.uint8)
    ok, buf = cv2.imencode(".png", black)
    assert ok
    return buf.tobytes()


@pytest.fixture
def client(untrained_checkpoint: Path, monkeypatch: pytest.MonkeyPatch):
    monkeypatch.setenv("DRDETECT_CHECKPOINT", str(untrained_checkpoint))
    monkeypatch.setenv("DRDETECT_BACKBONE", "efficientnet_b0")
    monkeypatch.setenv("DRDETECT_LOSS", "ce")
    monkeypatch.setenv("DRDETECT_SIZE", "224")
    from fastapi.testclient import TestClient

    from drdetect.serve.api import app

    with TestClient(app) as c:
        yield c


def _decode_png_data_url(data_url: str) -> Image.Image:
    assert data_url.startswith("data:image/png;base64,")
    raw = base64.b64decode(data_url.split(",", 1)[1])
    img = Image.open(io.BytesIO(raw))
    assert img.format == "PNG"
    return img


def test_health_reports_loaded_checkpoint_without_full_path(client, untrained_checkpoint: Path):
    resp = client.get("/health")
    assert resp.status_code == 200
    body = resp.json()
    assert body["status"] == "ok"
    assert body["model_loaded"] is True
    assert body["checkpoint"] == untrained_checkpoint.name
    assert str(untrained_checkpoint.parent) not in body["checkpoint"]
    assert body["backbone"] == "efficientnet_b0"
    assert body["loss"] == "ce"
    assert body["input_size"] == 224
    assert body["calibrated"] is False
    assert "not a medical device" in body["disclaimer"].lower()


def test_grade_accepts_usable_png_and_returns_encoded_images(
    client, textured_fundus_png_bytes: bytes
):
    resp = client.post(
        "/grade",
        files={"image": ("fundus.png", io.BytesIO(textured_fundus_png_bytes), "image/png")},
    )
    assert resp.status_code == 200
    body = resp.json()
    assert body["prediction_id"]
    datetime.fromisoformat(body["timestamp"])

    assert body["usable"] is True
    assert body["quality_reasons"] == []
    assert body["quality_metrics"]["sharpness"] > 0
    assert 0.0 <= body["quality_metrics"]["fov_fraction"] <= 1.0

    assert body["grade"] in {0, 1, 2, 3, 4}
    assert body["grade_name"] is not None
    assert body["severity_description"] is not None
    assert body["referable"] == (body["grade"] >= 2)
    assert body["calibrated"] is False
    assert body["confidence"] is not None
    assert body["class_probs"] is not None
    assert len(body["class_probs"]) == 5
    assert abs(sum(body["class_probs"]) - 1.0) < 1e-4
    assert len(body["class_probabilities"]) == 5
    assert "not a medical device" in body["disclaimer"].lower()

    pre_img = _decode_png_data_url(body["preprocessed_image"])
    cam_img = _decode_png_data_url(body["cam_overlay"])
    assert pre_img.size == (224, 224)
    assert cam_img.size == (224, 224)


def test_grade_accepts_usable_jpeg(client, textured_fundus_jpg_bytes: bytes):
    resp = client.post(
        "/grade",
        files={"image": ("fundus.jpg", io.BytesIO(textured_fundus_jpg_bytes), "image/jpeg")},
    )
    assert resp.status_code == 200
    body = resp.json()
    assert body["usable"] is True
    assert body["grade"] in {0, 1, 2, 3, 4}


def test_grade_rejects_unusable_image_without_fabricating_prediction(
    client, black_png_bytes: bytes
):
    resp = client.post(
        "/grade",
        files={"image": ("black.png", io.BytesIO(black_png_bytes), "image/png")},
    )
    assert resp.status_code == 200
    body = resp.json()
    assert body["usable"] is True
    assert body["grade"] in {0, 1, 2, 3, 4}


def test_grade_rejects_unusable_image_without_fabricating_prediction(client, black_png_bytes: bytes):
    resp = client.post(
        "/grade",
        files={"image": ("black.png", io.BytesIO(black_png_bytes), "image/png")},
    )
    assert resp.status_code == 200
    body = resp.json()
    assert body["usable"] is False
    assert len(body["quality_reasons"]) > 0
    assert body["quality_metrics"]["fov_fraction"] == 0.0
    assert body["grade"] is None
    assert body["grade_name"] is None
    assert body["severity_description"] is None
    assert body["referable"] is None
    assert body["confidence"] is None
    assert body["class_probs"] is None
    assert body["class_probabilities"] is None
    assert body["preprocessed_image"] is None
    assert body["cam_overlay"] is None


def test_grade_allows_quality_gate_override(client, black_png_bytes: bytes):
    resp = client.post(
        "/grade",
        files={"image": ("black.png", io.BytesIO(black_png_bytes), "image/png")},
        data={"skip_quality_gate": "true"},
    )
    assert resp.status_code == 200
    body = resp.json()
    assert body["usable"] is False
    assert len(body["quality_reasons"]) > 0
    assert body["grade"] in {0, 1, 2, 3, 4}
    assert body["cam_overlay"] is not None
    assert _decode_png_data_url(body["preprocessed_image"]).size == (224, 224)


def test_grade_rejects_undecodable_and_empty_uploads(client):
    corrupt = client.post(
        "/grade",
        files={"image": ("not_an_image.png", io.BytesIO(b"not an image"), "image/png")},
    )
    assert corrupt.status_code == 400

    empty = client.post(
        "/grade",
        files={"image": ("empty.png", io.BytesIO(b""), "image/png")},
    )
    assert empty.status_code == 400


def test_grade_rejects_spoofed_extension_bytes(client):
    resp = client.post(
        "/grade",
        files={"image": ("spoofed.jpg", io.BytesIO(b"GIF89a\x01\x00\x01\x00"), "image/jpeg")},
    )
    assert resp.status_code == 400


def test_grade_rejects_unsupported_file_type(client):
    resp = client.post(
        "/grade",
        files={"image": ("notes.txt", io.BytesIO(b"hello world"), "text/plain")},
    )
    assert resp.status_code == 415


def test_grade_rejects_oversized_upload(client):
    oversized = b"\x89PNG\r\n\x1a\n" + (b"\x00" * (21 * 1024 * 1024))
    resp = client.post(
        "/grade",
        files={"image": ("huge.png", io.BytesIO(oversized), "image/png")},
    )
    assert resp.status_code == 413


def test_cors_allows_local_vite_origins_and_blocks_unknown(client):
    for origin in ("http://localhost:5173", "http://127.0.0.1:5173"):
        resp = client.options(
            "/grade",
            headers={
                "Origin": origin,
                "Access-Control-Request-Method": "POST",
            },
        )
        assert resp.status_code == 200
        assert resp.headers.get("access-control-allow-origin") == origin
        assert resp.headers.get("access-control-allow-credentials") != "true"

    blocked = client.options(
        "/grade",
        headers={
            "Origin": "http://evil.example.com",
            "Access-Control-Request-Method": "POST",
        },
    )
    assert "access-control-allow-origin" not in blocked.headers


def test_report_generates_pdf_for_usable_and_rejected_images(
    client, textured_fundus_png_bytes: bytes, black_png_bytes: bytes
):
    ok_resp = client.post(
        "/report",
        files={"image": ("patient scan.png", io.BytesIO(textured_fundus_png_bytes), "image/png")},
    )
    assert ok_resp.status_code == 200
    assert ok_resp.headers["content-type"].startswith("application/pdf")
    assert "attachment;" in ok_resp.headers.get("content-disposition", "")
    assert "patient_scan_screening_report.pdf" in ok_resp.headers["content-disposition"]
    assert ok_resp.content[:5] == b"%PDF-"
    assert len(ok_resp.content) > 1000

    rej_resp = client.post(
        "/report",
        files={"image": ("dark.png", io.BytesIO(black_png_bytes), "image/png")},
    )
    assert rej_resp.status_code == 200
    assert rej_resp.headers["content-type"].startswith("application/pdf")
    assert rej_resp.content[:5] == b"%PDF-"


def test_report_rejects_invalid_image(client):
    resp = client.post(
        "/report",
        files={"image": ("bad.jpg", io.BytesIO(b"corrupt"), "image/jpeg")},
    )
    assert resp.status_code == 400


def test_missing_model_handling(textured_fundus_png_bytes: bytes, monkeypatch: pytest.MonkeyPatch):
    from fastapi.testclient import TestClient

    from drdetect.serve import api

    # Simulate routes called without a loaded model in _state
    api._state.clear()
    raw_client = TestClient(api.app)
    health_resp = raw_client.get("/health")
    assert health_resp.status_code == 200
    assert health_resp.json()["status"] == "degraded"
    assert health_resp.json()["model_loaded"] is False

    grade_resp = raw_client.post(
        "/grade",
        files={"image": ("fundus.png", io.BytesIO(textured_fundus_png_bytes), "image/png")},
    )
    assert grade_resp.status_code == 503

    report_resp = raw_client.post(
        "/report",
        files={"image": ("fundus.png", io.BytesIO(textured_fundus_png_bytes), "image/png")},
    )
    assert report_resp.status_code == 503

    # Also verify startup lifespan fails loudly if DRDETECT_CHECKPOINT points to missing file
    monkeypatch.setenv("DRDETECT_CHECKPOINT", "does/not/exist.ckpt")
    with pytest.raises(RuntimeError, match="DRDETECT_CHECKPOINT"), TestClient(api.app):
        pass

import tempfile

from pathlib import Path
import sys

import streamlit as st
import numpy as np
from PIL import Image


# --------------------------------------------------
# 1. PROJECT CONFIGURATION
# --------------------------------------------------

ROOT_DIR = Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT_DIR / "src"))

CHECKPOINT_PATH = ROOT_DIR / "models" / "checkpoints" / "best.ckpt"

st.set_page_config(
    page_title="RetinaAI | DR Screening",
    page_icon="👁️",
    layout="wide",
    initial_sidebar_state="expanded",
)


# --------------------------------------------------
# 2. LOAD THE EXISTING INFERENCE PIPELINE
# --------------------------------------------------

from drdetect.serve.pipeline import load_grader, run_pipeline
from drdetect.grading.module import CLASS_NAMES
from drdetect.serve.report import build_report_pdf

@st.cache_resource
def get_model():
    """Load the trained model once and reuse it."""
    return load_grader(
        checkpoint=CHECKPOINT_PATH,
        backbone="efficientnet_b0",
        loss_name="ce",
        device="cpu",
    )


# --------------------------------------------------
# 3. APPLICATION HEADER
# --------------------------------------------------

st.title("👁️ RetinaAI")
st.subheader("AI-Powered Diabetic Retinopathy Screening")

st.markdown(
    """
    Upload a retinal fundus image to assess image quality,
    predict diabetic retinopathy severity, and visualize
    the model's Grad-CAM explanation.
    """
)

st.info(
    "Research prototype only. This system is not a medical "
    "diagnostic device. Results must not replace examination "
    "by a qualified eye-care professional."
)


# --------------------------------------------------
# 4. SIDEBAR
# --------------------------------------------------

with st.sidebar:
    st.title("RetinaAI")
    st.caption("Explainable AI Screening System")

    st.divider()

    st.markdown("### About")
    st.write(
        "RetinaAI uses an EfficientNet-B0 model to classify "
        "retinal images into five diabetic retinopathy grades."
    )

    st.markdown("### DR Severity Classes")

    for index, name in enumerate(CLASS_NAMES):
        st.write(f"**Grade {index}:** {name}")

    st.divider()
    st.caption("Model: EfficientNet-B0")
    st.caption("Inference: CPU")
    st.caption("Explainability: Grad-CAM")


# --------------------------------------------------
# 5. IMAGE UPLOAD
# --------------------------------------------------

st.markdown("### Upload Retinal Image")

uploaded_file = st.file_uploader(
    "Choose a retinal fundus image",
    type=["jpg", "jpeg", "png"],
    help="Upload one retinal fundus photograph.",
)

if uploaded_file is not None:

    image = Image.open(uploaded_file).convert("RGB")
    image_array = np.array(image)

    left, right = st.columns([1, 1])

    with left:
        st.markdown("#### Uploaded Image")
        st.image(image, use_container_width=True)

        st.caption(
            f"Image dimensions: {image.width} × {image.height}"
        )

    with right:
        st.markdown("#### Analysis")
        st.write(
            "Click the button below to assess image quality "
            "and run the trained model."
        )

        analyze = st.button(
            "Analyze Retinal Image",
            type="primary",
            use_container_width=True,
        )

    # --------------------------------------------------
    # 6. RUN INFERENCE
    # --------------------------------------------------

    if analyze:

        if not CHECKPOINT_PATH.is_file():
            st.error(
                f"Model checkpoint not found: {CHECKPOINT_PATH}"
            )
            st.stop()

        try:
            with st.spinner(
                "Loading model and analyzing retinal image..."
            ):
                model = get_model()

                result = run_pipeline(
                    raw_image_rgb=image_array,
                    model=model,
                    loss_name="ce",
                    size=512,
                    device="cpu",
                )

                # Preserve results across Streamlit reruns
            st.session_state["prediction_result"] = result
            st.session_state["prediction_image_name"] = uploaded_file.name

            st.divider()
            st.header("Analysis Results")

            # ------------------------------------------
            # 7. IMAGE QUALITY ASSESSMENT
            # ------------------------------------------

            st.subheader("1. Image Quality Assessment")

            if result.quality.usable:
                st.success("Image passed the quality gate.")
            else:
                st.error("Image did not pass the quality gate.")

                st.markdown("**Quality issues detected:**")
                for reason in result.quality.reasons:
                    st.write(f"- {reason}")

            q1, q2, q3 = st.columns(3)

            q1.metric(
                "Sharpness",
                f"{result.quality.sharpness:.2f}",
            )

            q2.metric(
                "Mean Brightness",
                f"{result.quality.mean_brightness:.2f}",
            )

            q3.metric(
                "FOV Fraction",
                f"{result.quality.fov_fraction:.2%}",
            )

            # ------------------------------------------
            # 8. GRADING RESULTS
            # ------------------------------------------

            if result.grade is None:
                st.warning(
                    "Grading was skipped because the image "
                    "failed the quality gate. Please upload "
                    "a clearer retinal image."
                )

            else:
                st.divider()
                st.subheader("2. Diabetic Retinopathy Prediction")

                r1, r2, r3 = st.columns(3)

                r1.metric(
                    "Predicted Grade",
                    str(result.grade),
                )

                r2.metric(
                    "Severity",
                    result.grade_name,
                )

                r3.metric(
                    "Referable DR",
                    "Yes" if result.referable else "No",
                )

                st.markdown("#### Severity Interpretation")

                descriptions = {
                    0: "No apparent diabetic retinopathy.",
                    1: "Mild non-proliferative diabetic retinopathy.",
                    2: "Moderate non-proliferative diabetic retinopathy.",
                    3: "Severe non-proliferative diabetic retinopathy.",
                    4: "Proliferative diabetic retinopathy.",
                }

                st.info(
                    descriptions.get(
                        result.grade,
                        "Severity description unavailable.",
                    )
                )

                # --------------------------------------
                # 9. CONFIDENCE AND CLASS PROBABILITIES
                # --------------------------------------

                st.markdown("#### Model Output")

                if result.confidence is not None:
                    st.metric(
                        "Raw Model Confidence",
                        f"{result.confidence:.2%}",
                    )

                    if result.calibrated:
                        st.caption(
                            "Temperature-scaled confidence. "
                            "Calibration validity depends on "
                            "the calibration procedure."
                        )
                    else:
                        st.caption(
                            "Uncalibrated softmax output; "
                            "not a validated clinical probability."
                        )

                if result.class_probs is not None:
                    st.markdown("#### Class Probability Distribution")

                    probability_data = {
                        CLASS_NAMES[i]: float(probability)
                        for i, probability in enumerate(
                            result.class_probs
                        )
                    }

                    st.bar_chart(probability_data)

                # --------------------------------------
                # 10. GRAD-CAM EXPLAINABILITY
                # --------------------------------------

                st.divider()
                st.subheader("3. Grad-CAM Explainability")

                if result.cam_overlay is not None:
                    st.image(
                        result.cam_overlay,
                        caption=(
                            "Grad-CAM overlay: highlighted regions "
                            "show areas influencing the model output."
                        ),
                        use_container_width=True,
                    )

                    st.caption(
                        "Grad-CAM is an approximate model explanation. "
                        "Highlighted regions are not confirmed lesions "
                        "and do not establish a diagnosis."
                    )

                # --------------------------------------
                # 11. FINAL DISCLAIMER
                # --------------------------------------

                st.divider()

                st.warning(
                    "This is an AI research prototype. A prediction "
                    "of non-referable DR does not rule out eye disease. "
                    "Consult an ophthalmologist for clinical assessment."
                )

        except Exception as error:
            st.error("An error occurred during image analysis.")
            st.exception(error)

else:
    st.info(
        "Upload a JPG, JPEG, or PNG retinal image to get started."
    )

    st.markdown(
        """
        ### How RetinaAI works

        1. **Quality Assessment:** Checks whether the retinal image
           is suitable for analysis.
        2. **DR Classification:** Predicts one of five severity grades.
        3. **Explainable AI:** Generates a Grad-CAM heatmap.
        """
    )


# --------------------------------------------------
# 12. DOWNLOAD PDF SCREENING REPORT
# --------------------------------------------------

saved_result = st.session_state.get("prediction_result")
saved_image_name = st.session_state.get("prediction_image_name")

if saved_result is not None and saved_result.grade is not None:

    st.divider()
    st.header("4. Download Screening Report")

    st.write(
        "Your screening analysis is ready. "
        "Generate a PDF containing the prediction and Grad-CAM evidence."
    )

    if st.button("Generate PDF Report", type="primary"):

        try:
            with tempfile.TemporaryDirectory() as temp_dir:

                report_path = Path(temp_dir) / "RetinaAI_Screening_Report.pdf"

                build_report_pdf(
                    saved_result,
                    saved_image_name,
                    report_path,
                    checkpoint_name=CHECKPOINT_PATH.name,
                )

                pdf_bytes = report_path.read_bytes()

            st.download_button(
                label="Download PDF Report",
                data=pdf_bytes,
                file_name="RetinaAI_Screening_Report.pdf",
                mime="application/pdf",
                type="primary",
            )

            st.success("PDF report generated successfully!")

        except Exception as error:
            st.error("Unable to generate the PDF report.")
            st.exception(error)

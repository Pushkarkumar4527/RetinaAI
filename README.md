<div align="center">

# RetinaAI
### Explainable AI-Powered Diabetic Retinopathy Screening System

An AI-based research prototype for analysing retinal fundus images, estimating diabetic retinopathy severity, and presenting model outputs through an accessible web interface.

[![Python](https://img.shields.io/badge/Python-3.11-blue?logo=python)](https://www.python.org/)
[![PyTorch](https://img.shields.io/badge/PyTorch-Deep%20Learning-ee4c2c?logo=pytorch)](https://pytorch.org/)
[![Streamlit](https://img.shields.io/badge/UI-Streamlit-ff4b4b?logo=streamlit)](https://streamlit.io/)
[![Status](https://img.shields.io/badge/Status-Research%20Prototype-orange)](#limitations-and-responsible-use)
[![Not a medical device](https://img.shields.io/badge/Not%20for-Clinical%20Diagnosis-red)](#limitations-and-responsible-use)

</div>

---

## Overview

Diabetic retinopathy (DR) is a diabetes-related eye condition that can lead to vision loss when it is not detected and managed in time. Retinal fundus photography provides a way to examine the retina, but reviewing large numbers of images requires trained specialists and can be difficult in resource-constrained settings.

**RetinaAI** explores how deep learning and computer vision can support the analysis of retinal fundus images. The project uses an image-classification pipeline to estimate the severity grade of diabetic retinopathy and provides a web interface to make experimentation and demonstration easier.

The system is intended as an educational and research prototype. Its predictions are not a diagnosis and must not be used to make clinical decisions.

## Project Objectives

- Build an image-based pipeline for diabetic retinopathy severity classification.
- Prepare retinal fundus images for model input using image preprocessing.
- Train and evaluate a deep-learning model on a labelled retinal image dataset.
- Present predictions through a simple Streamlit application.
- Explore explainability and responsible reporting of model outputs.
- Keep experiments, limitations, and evaluation methodology documented.

## Key Capabilities

| Component | Purpose |
|---|---|
| Fundus image input | Accepts a retinal fundus image for analysis |
| Image preprocessing | Applies the preprocessing steps implemented in the project |
| DR severity classification | Predicts one of five diabetic retinopathy grades |
| Prediction interface | Displays the model output in a Streamlit application |
| Model evaluation | Supports evaluation using classification metrics and confusion-matrix analysis |
| Explainability components | The repository includes explainability modules; availability in the live workflow depends on the selected model and integration |

## Diabetic Retinopathy Grades

The classification task uses five severity categories:

| Grade | Category | General description |
|---:|---|---|
| 0 | No DR | No visible signs of diabetic retinopathy |
| 1 | Mild NPDR | Mild non-proliferative changes |
| 2 | Moderate NPDR | More than mild changes, but not severe NPDR |
| 3 | Severe NPDR | Severe non-proliferative changes |
| 4 | Proliferative DR (PDR) | Proliferative changes associated with advanced disease |

These labels follow the five-grade classification convention used by the dataset and project. They are not a substitute for an ophthalmologist's assessment.

## Model and Training

The current experimental grading baseline uses **EfficientNet-B0** with PyTorch and PyTorch Lightning.

The documented baseline experiment was trained using the APTOS 2019 labelled training set, with 512 × 512 preprocessed images and a five-class classification objective. Training and evaluation scripts are included in the repository.

Important experiment details:

- Dataset: APTOS 2019 Blindness Detection
- Task: Five-class DR severity classification
- Backbone: EfficientNet-B0
- Input resolution: 512 × 512
- Training framework: PyTorch / PyTorch Lightning
- Evaluation: held-out validation split and classification metrics

The current local baseline is a single-model experiment. It should not be confused with the five-model ensemble or hosted model published by the upstream repository.

### Dataset and split considerations

APTOS 2019 contains labelled training images and an unlabelled test set. The unlabelled test images must not be treated as ground-truth evaluation data.

APTOS does not provide patient identifiers suitable for a true patient-level split. The project uses perceptual-hash grouping to reduce the risk of near-duplicate images crossing split boundaries. This is a mitigation, not a substitute for patient-level separation.

## Results and Evaluation

Model performance should be reported with the exact experiment configuration, split, checkpoint, and evaluation method.

For this project, use the saved experiment outputs and evaluation reports as the source of truth. Do not interpret a validation score as independent clinical performance. In particular, a decision threshold selected and evaluated on the same validation data can produce optimistic sensitivity and specificity estimates.

Recommended metrics to report include:

- Accuracy
- Per-class precision, recall, and F1-score
- Confusion matrix
- Quadratic Weighted Kappa (QWK)
- Sensitivity and specificity for referable DR, with the threshold-selection procedure stated
- Calibration metrics, where applicable

No claim of clinical validation, regulatory approval, or diagnostic accuracy is made by this project.

## System Workflow

```mermaid
flowchart TD
    A[Upload retinal fundus image] --> B[Image validation]
    B --> C[Preprocessing]
    C --> D[EfficientNet-B0 classifier]
    D --> E[Predicted DR grade]
    E --> F[Display result in Streamlit]
    F --> G[Research review by a qualified human]
```

The workflow above represents the current grading prototype. Additional repository modules may support quality assessment, segmentation, localization, or explainability experiments; these should only be described as end-to-end application features once they are integrated and tested in the running application.

## Technology Stack

| Area | Technologies |
|---|---|
| Programming language | Python |
| Deep learning | PyTorch, PyTorch Lightning |
| Model architecture | EfficientNet-B0 via `timm` |
| Image processing | OpenCV, Albumentations |
| Data handling | NumPy, Pandas |
| Machine learning utilities | scikit-learn, torchmetrics |
| Web application | Streamlit |
| Explainability research modules | Grad-CAM-related components in the codebase |
| Testing | pytest |
| Version control | Git and GitHub |

Refer to `requirements.txt` and `pyproject.toml` for the project's dependency configuration.

## Repository Structure

```text
RetinaAI/
├── data/
│   ├── raw/                 # Local source datasets (not committed)
│   ├── interim/             # Intermediate processing outputs
│   └── processed/           # Preprocessed images (not committed)
├── docs/                    # Project documentation and experiment reports
├── models/
│   ├── checkpoints/         # Local model checkpoints (not committed)
│   └── exported/            # Exported model files (not committed)
├── notebooks/               # Experiment and exploration notebooks
├── scripts/                 # Preprocessing, training, evaluation and utility scripts
├── simulation/              # Simulation-related code
├── src/
│   └── drdetect/             # Reusable project modules
├── tests/                   # Unit and integration tests
├── streamlit_app.py          # Streamlit user interface
├── app.py                    # Existing upstream/demo entry point; see project notes
├── requirements.txt
├── pyproject.toml
├── DATASET_CARD.md
├── MODEL_CARD.md
└── README.md
```

Raw datasets, trained weights, and other large artifacts are intentionally excluded from Git. Obtain datasets from their official sources and follow their individual terms.

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/Pushkarkumar4527/RetinaAI.git
cd RetinaAI
```

### 2. Create and activate a virtual environment

**Windows PowerShell**

```powershell
python -m venv .venv
.venv\Scripts\Activate.ps1
```

**macOS / Linux**

```bash
python -m venv .venv
source .venv/bin/activate
```

### 3. Install dependencies

```bash
python -m pip install --upgrade pip
pip install -r requirements.txt
pip install -e .
```

If the project is being run in a fresh environment, check the dependency versions and Python version specified in the repository configuration. Some deep-learning packages may require a platform-specific installation.

### 4. Prepare the dataset

Download the APTOS 2019 dataset from its official Kaggle competition page:

https://www.kaggle.com/c/aptos2019-blindness-detection

Place the labelled training CSV and training images in the expected local directory:

```text
data/raw/aptos/
├── train.csv
└── train_images/
```

Do not commit the dataset to GitHub. Confirm that you have accepted and complied with the dataset's terms before using it.

### 5. Preprocess the images

Example command:

```bash
python scripts/preprocess.py \
  --dataset aptos \
  --raw-dir data/raw/aptos \
  --out-dir data/processed \
  --manifest-dir data/manifests \
  --size 512
```

On Windows PowerShell, the same command can be entered on one line:

```powershell
python scripts/preprocess.py --dataset aptos --raw-dir data/raw/aptos --out-dir data/processed --manifest-dir data/manifests --size 512
```

Check `python scripts/preprocess.py --help` for all available options.

### 6. Train the baseline model

Training requires a generated manifest and the corresponding processed image directory. Example:

```bash
python scripts/train.py \
  --manifest data/manifests/aptos_512.csv \
  --data-root data/processed \
  --backbone efficientnet_b0 \
  --size 512 \
  --batch-size 4 \
  --epochs 15 \
  --folds 0 \
  --n-splits 5 \
  --loss ce \
  --monitor val/qwk \
  --out-dir models/checkpoints \
  --run-name retinaai_baseline
```

Adjust paths to match the actual manifest and output layout on your machine. Run `python scripts/train.py --help` to inspect all supported arguments.

### 7. Launch the Streamlit application

```bash
streamlit run streamlit_app.py
```

If the application requires a trained checkpoint, place the compatible checkpoint in the location configured by the application. Do not commit model weights to the repository.

## Testing

Run the test suite with:

```bash
pytest
```

For linting, if Ruff is installed:

```bash
ruff check .
```

Tests and lint checks should be run in the same environment used for development. Record any skipped tests or environment-specific limitations when reporting results.

## Limitations and Responsible Use

- **Research prototype only:** RetinaAI is not a medical device and is not approved or validated for clinical diagnosis.
- **Human review is essential:** A qualified eye-care professional must make clinical assessments.
- **Dataset limitations:** APTOS is a finite dataset and does not represent every camera, population, or clinical setting.
- **No patient-level identifiers:** Perceptual-hash grouping helps reduce near-duplicate leakage but does not establish patient-level independence.
- **External generalisation is unverified for this local baseline:** Performance on other hospitals, cameras, and populations must not be assumed.
- **Thresholds matter:** Sensitivity and specificity depend on the operating threshold and how it was selected. Validation tuning must not be presented as independent test performance.
- **Explainability is not proof:** Heatmaps and visual explanations can be misleading and do not establish that a prediction is clinically correct.

If an image is ungradable, uncertain, or produces an unexpected result, it should be referred for professional review rather than interpreted as reassurance.

## Project Contributions and Provenance

This repository is an adapted and extended implementation based on the open-source project:

**Original project:** [Diabetic-Retinopathy-Detection](https://github.com/adarshcod30/Diabetic-Retinopathy-Detection) by **Adarsh Dwivedi**.

The upstream repository provided the starting codebase and project modules. This RetinaAI repository maintains that provenance and documents the work carried out in this implementation, including the local training/evaluation workflow and the Streamlit application.

When presenting or evaluating this project, distinguish between:
- components and code inherited from the upstream repository;
- modifications and integrations made in this RetinaAI implementation;
- experiments actually run in this project;
- planned features that have not yet been integrated or validated.

Dataset creators and maintainers retain their respective rights and dataset terms. See `DATASET_CARD.md`, `MODEL_CARD.md`, and the relevant dataset sources for further details.

## Acknowledgements

- **Adarsh Dwivedi** for the upstream Diabetic-Retinopathy-Detection repository that served as the starting point.
- The APTOS 2019 dataset contributors and organisers.
- The researchers and maintainers of the retinal imaging datasets and open-source libraries used by this project.

## License

Check the repository's `LICENSE` file and the upstream project's license before redistributing or modifying inherited code. Dataset images and trained model weights may have separate terms; the code license does not automatically grant rights to redistribute those assets.

---

<div align="center">

**RetinaAI — An AI research prototype for retinal image analysis**

Built for learning, experimentation, and responsible exploration of healthcare AI.

</div>

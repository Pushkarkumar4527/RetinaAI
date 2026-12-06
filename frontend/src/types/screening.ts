export interface QualityMetricsResponse {
  sharpness: number
  mean_brightness: number
  dark_fraction: number
  bright_fraction: number
  fov_fraction: number
}

export interface HealthResponse {
  status: string
  model_loaded: boolean
  checkpoint: string | null
  backbone: string | null
  loss: string | null
  input_size: number | null
  calibrated: boolean
  disclaimer: string
}

export interface GradeResponse {
  prediction_id: string
  timestamp: string
  usable: boolean
  quality_metrics: QualityMetricsResponse
  quality_reasons: string[]
  grade: number | null
  grade_name: string | null
  severity_description: string | null
  referable: boolean | null
  confidence: number | null
  calibrated: boolean
  class_probs: number[] | null
  class_probabilities: Record<string, number> | null
  preprocessed_image: string | null
  cam_overlay: string | null
  disclaimer: string
}

export interface LocalHistoryEntry {
  prediction_id: string
  timestamp: string
  filename: string
  usable: boolean
  quality_overridden: boolean
  grade: number
  grade_name: string
  severity_description: string | null
  referable: boolean
  confidence: number | null
  calibrated: boolean
  class_probs: number[] | null
}

export interface ValidatedImageInfo {
  file: File
  previewUrl: string
  width: number
  height: number
  sizeBytes: number
}

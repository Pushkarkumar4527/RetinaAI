import { GradeResponse, HealthResponse } from '../types/screening'

const RAW_BASE_URL =
  (import.meta.env.VITE_API_BASE_URL as string | undefined) || 'http://127.0.0.1:8000'

export const API_BASE_URL = RAW_BASE_URL.replace(/\/+$/, '')

export class ApiClientError extends Error {
  readonly status?: number
  readonly kind: 'network' | 'timeout' | 'http' | 'invalid_response'

  constructor(
    message: string,
    kind: 'network' | 'timeout' | 'http' | 'invalid_response',
    status?: number,
  ) {
    super(message)
    this.name = 'ApiClientError'
    this.kind = kind
    this.status = status
  }
}

async function fetchWithTimeout(
  url: string,
  init: RequestInit,
  timeoutMs: number,
  externalSignal?: AbortSignal,
): Promise<Response> {
  const controller = new AbortController()
  let timedOut = false

  const timeoutId = window.setTimeout(() => {
    timedOut = true
    controller.abort()
  }, timeoutMs)

  const onExternalAbort = () => controller.abort()
  externalSignal?.addEventListener('abort', onExternalAbort, { once: true })

  try {
    return await fetch(url, { ...init, signal: controller.signal })
  } catch (err) {
    if (timedOut) {
      throw new ApiClientError(
        `Request timed out after ${Math.round(timeoutMs / 1000)}s. The CPU backend may be busy.`,
        'timeout',
      )
    }
    if (externalSignal?.aborted) {
      throw err
    }
    throw new ApiClientError(
      `Cannot connect to RetinaAI backend at ${API_BASE_URL}. Confirm FastAPI/Uvicorn is running.`,
      'network',
    )
  } finally {
    window.clearTimeout(timeoutId)
    externalSignal?.removeEventListener('abort', onExternalAbort)
  }
}

async function parseErrorMessage(response: Response): Promise<string> {
  try {
    const text = await response.text()
    if (text) {
      const parsed = JSON.parse(text) as { detail?: unknown }
      if (typeof parsed.detail === 'string') return parsed.detail
      if (Array.isArray(parsed.detail)) {
        return parsed.detail
          .map((d) => (typeof d === 'object' && d && 'msg' in d ? String(d.msg) : String(d)))
          .join('; ')
      }
    }
  } catch {
    // Fall back to HTTP status message below
  }

  switch (response.status) {
    case 400:
      return 'Invalid or corrupted image file. Please verify the image and try again.'
    case 413:
      return 'Uploaded image exceeds the 20 MB size limit.'
    case 415:
      return 'Unsupported file type. Only JPG, JPEG, and PNG images are accepted.'
    case 422:
      return 'Invalid request payload (HTTP 422).'
    case 503:
      return 'Backend model is not loaded (HTTP 503).'
    default:
      return response.status >= 500
        ? `Backend server error (HTTP ${response.status}).`
        : `Request failed (HTTP ${response.status}).`
  }
}

async function parseJsonSafe<T>(response: Response): Promise<T> {
  try {
    return (await response.json()) as T
  } catch {
    throw new ApiClientError(
      'Backend returned an invalid JSON response.',
      'invalid_response',
      response.status,
    )
  }
}

function validateHealthPayload(data: HealthResponse): HealthResponse {
  if (typeof data.status !== 'string' || typeof data.model_loaded !== 'boolean') {
    throw new ApiClientError('Malformed /health response from backend.', 'invalid_response')
  }
  return data
}

function validateGradePayload(data: GradeResponse): GradeResponse {
  if (
    typeof data.prediction_id !== 'string' ||
    typeof data.usable !== 'boolean' ||
    !data.quality_metrics ||
    !Array.isArray(data.quality_reasons)
  ) {
    throw new ApiClientError('Malformed /grade response from backend.', 'invalid_response')
  }

  if (data.grade !== null) {
    if (typeof data.preprocessed_image !== 'string' || typeof data.cam_overlay !== 'string') {
      throw new ApiClientError(
        'Backend response is missing expected preprocessed or Grad-CAM image data.',
        'invalid_response',
      )
    }
  }

  return data
}

export async function getHealth(signal?: AbortSignal): Promise<HealthResponse> {
  const response = await fetchWithTimeout(
    `${API_BASE_URL}/health`,
    { method: 'GET' },
    8000,
    signal,
  )
  if (!response.ok) {
    throw new ApiClientError(await parseErrorMessage(response), 'http', response.status)
  }
  const data = await parseJsonSafe<HealthResponse>(response)
  return validateHealthPayload(data)
}

export async function gradeImage(
  file: File,
  skipQualityGate = false,
  signal?: AbortSignal,
): Promise<GradeResponse> {
  const formData = new FormData()
  formData.append('image', file)
  formData.append('skip_quality_gate', String(skipQualityGate))

  const response = await fetchWithTimeout(
    `${API_BASE_URL}/grade`,
    {
      method: 'POST',
      body: formData,
    },
    90000,
    signal,
  )

  if (!response.ok) {
    throw new ApiClientError(await parseErrorMessage(response), 'http', response.status)
  }
  const data = await parseJsonSafe<GradeResponse>(response)
  return validateGradePayload(data)
}

export async function downloadReport(
  file: File,
  skipQualityGate = false,
  signal?: AbortSignal,
): Promise<{ blob: Blob; filename: string }> {
  const formData = new FormData()
  formData.append('image', file)
  formData.append('skip_quality_gate', String(skipQualityGate))

  const response = await fetchWithTimeout(
    `${API_BASE_URL}/report`,
    {
      method: 'POST',
      body: formData,
    },
    90000,
    signal,
  )

  if (!response.ok) {
    throw new ApiClientError(await parseErrorMessage(response), 'http', response.status)
  }

  const blob = await response.blob()
  if (blob.size === 0) {
    throw new ApiClientError('Backend returned an empty PDF report.', 'invalid_response')
  }

  const disposition = response.headers.get('Content-Disposition') || ''
  const match = disposition.match(/filename="?([^"]+)"?/i)
  const baseStem = file.name.replace(/\.[^.]+$/, '') || 'fundus_image'
  const filename = match?.[1] || `${baseStem}_screening_report.pdf`

  return { blob, filename }
}

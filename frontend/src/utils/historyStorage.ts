import { GradeResponse, LocalHistoryEntry } from '../types/screening'

const STORAGE_KEY = 'retinaai_local_screening_history_v1'
const MAX_HISTORY_ITEMS = 50

export function readHistory(): LocalHistoryEntry[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.filter(
      (item): item is LocalHistoryEntry =>
        Boolean(item) &&
        typeof item.prediction_id === 'string' &&
        typeof item.timestamp === 'string' &&
        typeof item.filename === 'string' &&
        typeof item.grade === 'number',
    )
  } catch {
    return []
  }
}

export function saveHistoryEntry(
  response: GradeResponse,
  filename: string,
  qualityOverridden: boolean,
): LocalHistoryEntry[] {
  if (response.grade === null || response.grade_name === null || response.referable === null) {
    return readHistory()
  }

  const entry: LocalHistoryEntry = {
    prediction_id: response.prediction_id,
    timestamp: response.timestamp,
    filename,
    usable: response.usable,
    quality_overridden: qualityOverridden,
    grade: response.grade,
    grade_name: response.grade_name,
    severity_description: response.severity_description,
    referable: response.referable,
    confidence: response.confidence,
    calibrated: response.calibrated,
    class_probs: response.class_probs,
  }

  const existing = readHistory().filter((item) => item.prediction_id !== entry.prediction_id)
  const updated = [entry, ...existing].slice(0, MAX_HISTORY_ITEMS)
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated))
  } catch {
    // Ignore storage quota issues gracefully
  }
  return updated
}

export function deleteHistoryEntry(predictionId: string): LocalHistoryEntry[] {
  const updated = readHistory().filter((item) => item.prediction_id !== predictionId)
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated))
  } catch {
    // Ignore storage quota issues gracefully
  }
  return updated
}

export function clearHistoryEntries(): LocalHistoryEntry[] {
  try {
    window.localStorage.removeItem(STORAGE_KEY)
  } catch {
    // Ignore storage quota issues gracefully
  }
  return []
}

import { useCallback, useState } from 'react'
import { GradeResponse, LocalHistoryEntry } from '../types/screening'
import {
  clearHistoryEntries,
  deleteHistoryEntry,
  readHistory,
  saveHistoryEntry,
} from '../utils/historyStorage'

export function useScreeningHistory() {
  const [entries, setEntries] = useState<LocalHistoryEntry[]>(() => readHistory())

  const addEntry = useCallback(
    (response: GradeResponse, filename: string, qualityOverridden: boolean) => {
      const next = saveHistoryEntry(response, filename, qualityOverridden)
      setEntries(next)
    },
    [],
  )

  const removeEntry = useCallback((predictionId: string) => {
    setEntries(deleteHistoryEntry(predictionId))
  }, [])

  const clearAll = useCallback(() => {
    setEntries(clearHistoryEntries())
  }, [])

  return { entries, addEntry, removeEntry, clearAll }
}

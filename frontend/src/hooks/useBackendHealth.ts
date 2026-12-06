import { useCallback, useEffect, useState } from 'react'
import { getHealth } from '../api/client'
import { HealthResponse } from '../types/screening'

export interface BackendHealthState {
  health: HealthResponse | null
  loading: boolean
  error: string | null
  lastChecked: Date | null
  refresh: () => void
}

export function useBackendHealth(): BackendHealthState {
  const [health, setHealth] = useState<HealthResponse | null>(null)
  const [loading, setLoading] = useState<boolean>(true)
  const [error, setError] = useState<string | null>(null)
  const [lastChecked, setLastChecked] = useState<Date | null>(null)

  const checkHealth = useCallback(async (signal?: AbortSignal) => {
    setLoading(true)
    setError(null)
    try {
      const data = await getHealth(signal)
      setHealth(data)
      setLastChecked(new Date())
    } catch (err) {
      if (signal?.aborted) return
      setHealth(null)
      setError(err instanceof Error ? err.message : 'Unable to reach backend service.')
      setLastChecked(new Date())
    } finally {
      if (!signal?.aborted) {
        setLoading(false)
      }
    }
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    void checkHealth(controller.signal)
    return () => controller.abort()
  }, [checkHealth])

  const refresh = useCallback(() => {
    void checkHealth()
  }, [checkHealth])

  return { health, loading, error, lastChecked, refresh }
}

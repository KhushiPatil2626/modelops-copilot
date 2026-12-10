import { useState, useEffect, useCallback } from 'react'
import { fetchExperiments, fetchRuns } from '@/lib/api'
import type { Experiment, Run } from '@/types'

export function useExperiments() {
  const [experiments, setExperiments] = useState<Experiment[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await fetchExperiments()
      setExperiments(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load experiments')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { load() }, [load])

  return { experiments, loading, error, refetch: load }
}

export function useRuns(experimentId: string) {
  const [runs, setRuns] = useState<Run[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!experimentId) return
    setLoading(true)
    setError(null)
    fetchRuns(experimentId)
      .then(setRuns)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [experimentId])

  return { runs, loading, error }
}

import { useState, useEffect, useCallback } from 'react'
import { fetchModels, fetchModel } from '@/lib/api'
import type { RegisteredModel } from '@/types'

export function useModels() {
  const [models, setModels] = useState<RegisteredModel[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await fetchModels()
      setModels(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load models')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { load() }, [load])

  return { models, loading, error, refetch: load }
}

export function useModel(name: string) {
  const [model, setModel] = useState<RegisteredModel | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!name) return
    setLoading(true)
    fetchModel(name)
      .then(setModel)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [name])

  return { model, loading, error }
}

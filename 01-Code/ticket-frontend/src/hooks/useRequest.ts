import { useCallback, useEffect, useState } from 'react'
import { ApiError } from '../services/api'

export type RequestStatus = 'loading' | 'success' | 'error'

interface Settled<T> {
  requestKey: string
  data: T | undefined
  error: ApiError | null
}

function toApiError(cause: unknown): ApiError {
  if (cause instanceof ApiError) return cause
  return new ApiError({ status: 0, title: 'Error', detail: 'Something went wrong. Please try again.' })
}

/** Loads data for a key. `load` must be stable. Only the newest request can change the state. */
export function useRequest<T>(key: string, load: (signal: AbortSignal) => Promise<T>, keepPrevious = false) {
  const [attempt, setAttempt] = useState(0)
  const [settled, setSettled] = useState<Settled<T> | null>(null)
  const requestKey = `${key}#${attempt}`

  useEffect(() => {
    const controller = new AbortController()
    load(controller.signal).then(
      (data) => {
        if (!controller.signal.aborted) setSettled({ requestKey, data, error: null })
      },
      (cause: unknown) => {
        if (controller.signal.aborted) return
        setSettled((previous) => ({ requestKey, data: previous?.data, error: toApiError(cause) }))
      },
    )
    return () => controller.abort()
  }, [load, requestKey])

  const reload = useCallback(() => setAttempt((n) => n + 1), [])
  const current = settled?.requestKey === requestKey ? settled : null
  const status: RequestStatus = current === null ? 'loading' : current.error ? 'error' : 'success'
  const usable = current?.error === null || keepPrevious

  return { status, data: usable ? settled?.data : undefined, error: current?.error ?? null, reload }
}

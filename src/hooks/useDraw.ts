import { useState, useCallback } from 'react'
import { executeDraw } from '../lib/drawAlgorithm'
import type { Drawing, DrawResult } from '../types'

interface UseDrawOptions {
  participants: string[]
  exclusions: [string, string][]
  pastDrawings: Drawing[]
  avoidPastDrawings: number
}

export function useDraw({
  participants,
  exclusions,
  pastDrawings,
  avoidPastDrawings,
}: UseDrawOptions) {
  const [result, setResult] = useState<DrawResult | null>(null)
  const [error, setError] = useState<string | null>(null)

  const execute = useCallback(() => {
    setError(null)
    setResult(null)

    const recentDrawings = pastDrawings.slice(0, avoidPastDrawings)

    const outcome = executeDraw({
      participants,
      exclusions,
      pastDrawings: recentDrawings,
    })

    if (outcome.success) {
      setResult(outcome.result)
    } else {
      setError(outcome.error)
    }
  }, [participants, exclusions, pastDrawings, avoidPastDrawings])

  const reset = useCallback(() => {
    setResult(null)
    setError(null)
  }, [])

  const canDraw = participants.length >= 2

  return { result, error, execute, reset, canDraw }
}

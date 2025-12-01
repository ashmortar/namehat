import { useCallback } from 'react'
import { useLocalStorage } from './useLocalStorage'

const STORAGE_KEY = 'namehat-exclusions'

type ExclusionPair = [string, string]

function normalizePair(a: string, b: string): ExclusionPair {
  return a.localeCompare(b) < 0 ? [a, b] : [b, a]
}

function pairsEqual(p1: ExclusionPair, p2: ExclusionPair): boolean {
  const [a1, b1] = normalizePair(p1[0], p1[1])
  const [a2, b2] = normalizePair(p2[0], p2[1])
  return a1 === a2 && b1 === b2
}

export function useExclusions() {
  const [list, setList] = useLocalStorage<ExclusionPair[]>(STORAGE_KEY, [])

  const add = useCallback(
    (pair: ExclusionPair) => {
      const [a, b] = pair
      if (a === b) return

      const normalized = normalizePair(a, b)
      const exists = list.some((p) => pairsEqual(p, normalized))
      if (exists) return

      setList((prev) => [...prev, normalized])
    },
    [list, setList]
  )

  const remove = useCallback(
    (pair: ExclusionPair) => {
      setList((prev) => prev.filter((p) => !pairsEqual(p, pair)))
    },
    [setList]
  )

  const isExcluded = useCallback(
    (a: string, b: string): boolean => {
      const normalized = normalizePair(a, b)
      return list.some((p) => pairsEqual(p, normalized))
    },
    [list]
  )

  const clear = useCallback(() => {
    setList([])
  }, [setList])

  const removeParticipant = useCallback(
    (name: string) => {
      setList((prev) => prev.filter((p) => p[0] !== name && p[1] !== name))
    },
    [setList]
  )

  return { list, add, remove, isExcluded, clear, removeParticipant }
}

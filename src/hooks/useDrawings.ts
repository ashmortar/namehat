import { useCallback } from 'react'
import { useLocalStorage } from './useLocalStorage'
import type { Drawing, DrawResult } from '../types'

const STORAGE_KEY = 'namehat-drawings'

export function useDrawings() {
  const [drawings, setDrawings] = useLocalStorage<Drawing[]>(STORAGE_KEY, [])

  const add = useCallback(
    (name: string, assignments: DrawResult) => {
      const newDrawing: Drawing = {
        id: crypto.randomUUID(),
        name: name.trim(),
        date: new Date().toISOString(),
        assignments,
      }
      setDrawings((prev) => [newDrawing, ...prev])
    },
    [setDrawings]
  )

  const remove = useCallback(
    (id: string) => {
      setDrawings((prev) => prev.filter((d) => d.id !== id))
    },
    [setDrawings]
  )

  const update = useCallback(
    (id: string, updates: Partial<Omit<Drawing, 'id'>>) => {
      setDrawings((prev) => prev.map((d) => (d.id === id ? { ...d, ...updates } : d)))
    },
    [setDrawings]
  )

  const getRecent = useCallback(
    (count: number): Drawing[] => {
      return drawings.slice(0, count)
    },
    [drawings]
  )

  const clear = useCallback(() => {
    setDrawings([])
  }, [setDrawings])

  return { drawings, add, remove, update, getRecent, clear }
}

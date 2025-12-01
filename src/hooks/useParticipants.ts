import { useCallback } from 'react'
import { useLocalStorage } from './useLocalStorage'

const STORAGE_KEY = 'namehat-participants'

export function useParticipants() {
  const [list, setList] = useLocalStorage<string[]>(STORAGE_KEY, [])

  const add = useCallback(
    (name: string): boolean => {
      const trimmed = name.trim()
      if (!trimmed) return false

      const exists = list.some((p) => p.toLowerCase() === trimmed.toLowerCase())
      if (exists) return false

      setList((prev) => [...prev, trimmed])
      return true
    },
    [list, setList]
  )

  const remove = useCallback(
    (name: string) => {
      setList((prev) => prev.filter((p) => p !== name))
    },
    [setList]
  )

  const clear = useCallback(() => {
    setList([])
  }, [setList])

  return { list, add, remove, clear }
}

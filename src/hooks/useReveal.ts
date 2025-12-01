import { useState, useCallback, useMemo } from 'react'
import type { DrawResult, RevealMode } from '../types'

export function useReveal(result: DrawResult | null) {
  const [mode, setMode] = useState<RevealMode>('sequential')
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isRevealed, setIsRevealed] = useState(false)
  const [isTransitioning, setIsTransitioning] = useState(false)
  const [displayedGiverIndex, setDisplayedGiverIndex] = useState(0)

  const names = useMemo(() => (result ? Object.keys(result) : []), [result])

  const currentGiver = names[currentIndex] ?? null
  const currentRecipient = currentGiver && result ? (result[currentGiver] ?? null) : null
  const displayedGiver = names[displayedGiverIndex] ?? null

  const reveal = useCallback(() => {
    setIsRevealed(true)
  }, [])

  const next = useCallback(() => {
    if (currentIndex < names.length - 1) {
      setIsTransitioning(true)
      setIsRevealed(false)
      setTimeout(() => {
        const newIndex = currentIndex + 1
        setCurrentIndex(newIndex)
        setDisplayedGiverIndex(newIndex)
        setIsTransitioning(false)
      }, 400)
    }
  }, [currentIndex, names.length])

  const previous = useCallback(() => {
    if (currentIndex > 0) {
      setIsTransitioning(true)
      setIsRevealed(false)
      setTimeout(() => {
        const newIndex = currentIndex - 1
        setCurrentIndex(newIndex)
        setDisplayedGiverIndex(newIndex)
        setIsTransitioning(false)
      }, 400)
    }
  }, [currentIndex])

  const reset = useCallback(() => {
    setCurrentIndex(0)
    setDisplayedGiverIndex(0)
    setIsRevealed(false)
    setIsTransitioning(false)
  }, [])

  const isComplete = currentIndex === names.length - 1 && isRevealed
  const isFirst = currentIndex === 0
  const isLast = currentIndex === names.length - 1
  const total = names.length

  return {
    mode,
    setMode,
    currentIndex,
    currentGiver,
    displayedGiver,
    currentRecipient,
    isRevealed,
    isTransitioning,
    reveal,
    next,
    previous,
    reset,
    isComplete,
    isFirst,
    isLast,
    total,
  }
}

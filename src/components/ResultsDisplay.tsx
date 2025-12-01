import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronLeft, ChevronRight, Eye, List, Gift, Save, Copy, Check } from 'lucide-react'
import confetti from 'canvas-confetti'
import { Button } from './ui/button'
import { Input } from './ui/input'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from './ui/dialog'
import type { DrawResult, RevealMode } from '../types'

interface ResultsDisplayProps {
  result: DrawResult
  reveal: {
    mode: RevealMode
    setMode: (mode: RevealMode) => void
    currentIndex: number
    currentGiver: string | null
    displayedGiver: string | null
    currentRecipient: string | null
    isRevealed: boolean
    isTransitioning: boolean
    reveal: () => void
    next: () => void
    previous: () => void
    reset: () => void
    isFirst: boolean
    isLast: boolean
    total: number
  }
  onSave: (name: string) => void
  onDiscard: () => void
}

function fireConfetti() {
  const defaults = {
    spread: 360,
    ticks: 100,
    gravity: 0.8,
    decay: 0.94,
    startVelocity: 30,
    colors: ['#228B22', '#32CD32', '#90EE90', '#FFD700', '#FFA500'],
  }

  confetti({
    ...defaults,
    particleCount: 40,
    scalar: 1.2,
    shapes: ['circle', 'square'],
    origin: { x: 0.5, y: 0.5 },
  })

  confetti({
    ...defaults,
    particleCount: 25,
    scalar: 0.75,
    shapes: ['circle'],
    origin: { x: 0.3, y: 0.6 },
  })

  confetti({
    ...defaults,
    particleCount: 25,
    scalar: 0.75,
    shapes: ['square'],
    origin: { x: 0.7, y: 0.6 },
  })
}

export function ResultsDisplay({ result, reveal, onSave, onDiscard }: ResultsDisplayProps) {
  const [saveDialogOpen, setSaveDialogOpen] = useState(false)
  const [drawingName, setDrawingName] = useState('')
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null)
  const previousRevealedRef = useRef(false)

  useEffect(() => {
    if (reveal.isRevealed && !previousRevealedRef.current) {
      fireConfetti()
    }
    previousRevealedRef.current = reveal.isRevealed
  }, [reveal.isRevealed])

  const handleSave = () => {
    if (drawingName.trim()) {
      onSave(drawingName.trim())
      setSaveDialogOpen(false)
      setDrawingName('')
    }
  }

  const copyAssignment = async (giver: string, recipient: string, index: number) => {
    try {
      await navigator.clipboard.writeText(`${giver} → ${recipient}`)
      setCopiedIndex(index)
      setTimeout(() => setCopiedIndex(null), 2000)
    } catch {
      // Clipboard API not available
    }
  }

  const entries = Object.entries(result)

  return (
    <div className="space-y-4">
      <div className="flex justify-center gap-2">
        <Button
          variant={reveal.mode === 'sequential' ? 'default' : 'outline'}
          size="sm"
          onClick={() => {
            reveal.setMode('sequential')
            reveal.reset()
          }}
        >
          <Eye className="mr-1 size-4" />
          One at a Time
        </Button>
        <Button
          variant={reveal.mode === 'all' ? 'default' : 'outline'}
          size="sm"
          onClick={() => reveal.setMode('all')}
        >
          <List className="mr-1 size-4" />
          Show All
        </Button>
      </div>

      {reveal.mode === 'sequential' ? (
        <div className="flex flex-col items-center gap-4">
          <p className="text-muted-foreground text-sm">
            {reveal.currentIndex + 1} of {reveal.total}
          </p>

          <div className="perspective-1000 w-full max-w-sm">
            <motion.div
              className="preserve-3d relative h-48 cursor-pointer"
              animate={{ rotateY: reveal.isRevealed ? 180 : 0 }}
              transition={{ duration: 0.5 }}
              onClick={() => !reveal.isRevealed && !reveal.isTransitioning && reveal.reveal()}
            >
              <div className="bg-card absolute inset-0 flex flex-col items-center justify-center rounded-xl border-2 border-dashed p-6 backface-hidden">
                <Gift className="text-primary mb-4 size-12" />
                <AnimatePresence mode="wait">
                  <motion.p
                    key={reveal.displayedGiver}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="text-xl font-semibold"
                  >
                    {reveal.displayedGiver}
                  </motion.p>
                </AnimatePresence>
                <p className="text-muted-foreground mt-2 text-sm">
                  Tap to see who you're giving to
                </p>
              </div>

              <div className="bg-primary text-primary-foreground absolute inset-0 flex rotate-y-180 flex-col items-center justify-center rounded-xl border-2 p-6 backface-hidden">
                <p className="text-sm opacity-80">You're giving to:</p>
                <p className="mt-2 text-3xl font-bold">{reveal.currentRecipient}</p>
              </div>
            </motion.div>
          </div>

          <div className="flex gap-2">
            <Button
              variant="outline"
              size="icon"
              onClick={reveal.previous}
              disabled={reveal.isFirst || reveal.isTransitioning}
            >
              <ChevronLeft />
            </Button>
            <Button
              variant="outline"
              size="icon"
              onClick={() => {
                if (reveal.isRevealed) {
                  reveal.next()
                } else {
                  reveal.reveal()
                }
              }}
              disabled={(reveal.isLast && reveal.isRevealed) || reveal.isTransitioning}
            >
              <ChevronRight />
            </Button>
          </div>
        </div>
      ) : (
        <ul className="space-y-2">
          {entries.map(([giver, recipient], index) => (
            <li
              key={giver}
              className="flex items-center justify-between rounded-md border px-3 py-2"
            >
              <span>
                <span className="font-medium">{giver}</span>
                <span className="text-muted-foreground mx-2">→</span>
                <span>{recipient}</span>
              </span>
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={() => copyAssignment(giver, recipient, index)}
              >
                {copiedIndex === index ? (
                  <Check className="size-4 text-green-600" />
                ) : (
                  <Copy className="size-4" />
                )}
              </Button>
            </li>
          ))}
        </ul>
      )}

      <div className="flex justify-center gap-2 pt-4">
        <Button variant="outline" onClick={onDiscard}>
          Discard
        </Button>
        <Button onClick={() => setSaveDialogOpen(true)}>
          <Save className="mr-1 size-4" />
          Save Drawing
        </Button>
      </div>

      <Dialog open={saveDialogOpen} onOpenChange={setSaveDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Save Drawing</DialogTitle>
            <DialogDescription>
              Give this drawing a name to save it to your history.
            </DialogDescription>
          </DialogHeader>
          <Input
            value={drawingName}
            onChange={(e) => setDrawingName(e.target.value)}
            placeholder="e.g., Christmas 2024, Office Party"
            autoFocus
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => setSaveDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSave} disabled={!drawingName.trim()}>
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

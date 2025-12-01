import { Shuffle, AlertCircle } from 'lucide-react'
import { Button } from './ui/button'

interface DrawButtonProps {
  onDraw: () => void
  disabled: boolean
  error: string | null
}

export function DrawButton({ onDraw, disabled, error }: DrawButtonProps) {
  return (
    <div className="flex flex-col items-center gap-3">
      <Button onClick={onDraw} disabled={disabled} size="lg" className="w-full max-w-xs text-lg">
        <Shuffle className="mr-2" />
        Draw Names!
      </Button>

      {disabled && !error && (
        <p className="text-muted-foreground text-sm">Need at least 2 participants to draw</p>
      )}

      {error && (
        <div className="text-destructive flex items-center gap-2">
          <AlertCircle className="size-4" />
          <p className="text-sm">{error}</p>
        </div>
      )}
    </div>
  )
}

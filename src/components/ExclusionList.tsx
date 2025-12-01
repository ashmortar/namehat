import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, X, Ban } from 'lucide-react'
import { Button } from './ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select'

interface ExclusionListProps {
  participants: string[]
  list: [string, string][]
  add: (pair: [string, string]) => void
  remove: (pair: [string, string]) => void
}

export function ExclusionList({ participants, list, add, remove }: ExclusionListProps) {
  const [personA, setPersonA] = useState<string>('')
  const [personB, setPersonB] = useState<string>('')

  const handleAdd = () => {
    if (personA && personB && personA !== personB) {
      add([personA, personB])
      setPersonA('')
      setPersonB('')
    }
  }

  const availableForB = participants.filter((p) => p !== personA)

  if (participants.length < 2) {
    return (
      <div className="text-muted-foreground flex flex-col items-center justify-center py-8">
        <Ban className="mb-2 size-12 opacity-50" />
        <p>Need at least 2 participants</p>
        <p className="text-sm">Add more participants first</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <Select value={personA} onValueChange={setPersonA}>
          <SelectTrigger className="w-[140px]">
            <SelectValue placeholder="Person A" />
          </SelectTrigger>
          <SelectContent>
            {participants.map((p) => (
              <SelectItem key={p} value={p}>
                {p}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <span className="text-muted-foreground flex items-center">can't draw</span>

        <Select value={personB} onValueChange={setPersonB}>
          <SelectTrigger className="w-[140px]">
            <SelectValue placeholder="Person B" />
          </SelectTrigger>
          <SelectContent>
            {availableForB.map((p) => (
              <SelectItem key={p} value={p}>
                {p}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Button
          onClick={handleAdd}
          disabled={!personA || !personB || personA === personB}
          size="icon"
        >
          <Plus />
        </Button>
      </div>

      {list.length === 0 ? (
        <div className="text-muted-foreground flex flex-col items-center justify-center py-8">
          <Ban className="mb-2 size-12 opacity-50" />
          <p>No exclusions set</p>
          <p className="text-sm">Anyone can draw anyone (except themselves)</p>
        </div>
      ) : (
        <ul className="space-y-2">
          <AnimatePresence initial={false}>
            {list.map(([a, b]) => (
              <motion.li
                key={`${a}-${b}`}
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="flex items-center justify-between rounded-md border px-3 py-2"
              >
                <span>
                  {a} <span className="text-muted-foreground">↔</span> {b}
                </span>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  onClick={() => remove([a, b])}
                  aria-label={`Remove exclusion between ${a} and ${b}`}
                >
                  <X className="size-4" />
                </Button>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      )}

      {list.length > 0 && (
        <p className="text-muted-foreground text-sm">
          {list.length} exclusion{list.length !== 1 ? 's' : ''} (bidirectional)
        </p>
      )}
    </div>
  )
}

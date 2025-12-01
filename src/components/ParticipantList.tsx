import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, X, Users } from 'lucide-react'
import { Button } from './ui/button'
import { Input } from './ui/input'

interface ParticipantListProps {
  list: string[]
  add: (name: string) => boolean
  remove: (name: string) => void
}

export function ParticipantList({ list, add, remove }: ParticipantListProps) {
  const [name, setName] = useState('')
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    if (!name.trim()) {
      setError('Name cannot be empty')
      return
    }

    const success = add(name)
    if (success) {
      setName('')
    } else {
      setError('This name already exists')
    }
  }

  return (
    <div className="space-y-4">
      <form onSubmit={handleSubmit} className="flex gap-2">
        <Input
          value={name}
          onChange={(e) => {
            setName(e.target.value)
            setError(null)
          }}
          placeholder="Enter a name..."
          aria-label="Participant name"
          aria-invalid={!!error}
        />
        <Button type="submit" size="icon">
          <Plus />
        </Button>
      </form>

      {error && <p className="text-destructive text-sm">{error}</p>}

      {list.length === 0 ? (
        <div className="text-muted-foreground flex flex-col items-center justify-center py-8">
          <Users className="mb-2 size-12 opacity-50" />
          <p>No participants yet</p>
          <p className="text-sm">Add some names to get started</p>
        </div>
      ) : (
        <ul className="space-y-2">
          <AnimatePresence initial={false}>
            {list.map((participant) => (
              <motion.li
                key={participant}
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="flex items-center justify-between rounded-md border px-3 py-2"
              >
                <span>{participant}</span>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  onClick={() => remove(participant)}
                  aria-label={`Remove ${participant}`}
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
          {list.length} participant{list.length !== 1 ? 's' : ''}
        </p>
      )}
    </div>
  )
}

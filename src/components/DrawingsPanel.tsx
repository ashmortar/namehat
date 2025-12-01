import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { History, Trash2, Plus } from 'lucide-react'
import { Button } from './ui/button'
import { Input } from './ui/input'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from './ui/accordion'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from './ui/alert-dialog'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from './ui/dialog'
import type { Drawing, DrawResult } from '../types'

interface DrawingsPanelProps {
  drawings: Drawing[]
  participants: string[]
  remove: (id: string) => void
  add: (name: string, assignments: DrawResult) => void
}

export function DrawingsPanel({ drawings, participants, remove, add }: DrawingsPanelProps) {
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [addDialogOpen, setAddDialogOpen] = useState(false)
  const [newDrawingName, setNewDrawingName] = useState('')
  const [newAssignments, setNewAssignments] = useState<Record<string, string>>({})

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    })
  }

  const handleAddDrawing = () => {
    const validAssignments = Object.fromEntries(
      Object.entries(newAssignments).filter(([, v]) => v.trim())
    )
    if (newDrawingName.trim() && Object.keys(validAssignments).length > 0) {
      add(newDrawingName.trim(), validAssignments)
      setAddDialogOpen(false)
      setNewDrawingName('')
      setNewAssignments({})
    }
  }

  const openAddDialog = () => {
    const initial: Record<string, string> = {}
    for (const p of participants) {
      initial[p] = ''
    }
    setNewAssignments(initial)
    setAddDialogOpen(true)
  }

  if (drawings.length === 0 && participants.length < 2) {
    return (
      <div className="text-muted-foreground flex flex-col items-center justify-center py-8">
        <History className="mb-2 size-12 opacity-50" />
        <p>No past drawings</p>
        <p className="text-sm">Completed drawings will appear here</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {participants.length >= 2 && (
        <Button variant="outline" size="sm" onClick={openAddDialog}>
          <Plus className="mr-1 size-4" />
          Add Past Drawing
        </Button>
      )}

      {drawings.length === 0 ? (
        <div className="text-muted-foreground flex flex-col items-center justify-center py-8">
          <History className="mb-2 size-12 opacity-50" />
          <p>No past drawings</p>
          <p className="text-sm">Completed drawings will appear here</p>
        </div>
      ) : (
        <Accordion type="single" collapsible>
          <AnimatePresence initial={false}>
            {drawings.map((drawing) => (
              <motion.div
                key={drawing.id}
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
              >
                <AccordionItem value={drawing.id}>
                  <AccordionTrigger className="hover:no-underline">
                    <div className="flex flex-col items-start">
                      <span className="font-medium">{drawing.name}</span>
                      <span className="text-muted-foreground text-xs">
                        {formatDate(drawing.date)}
                      </span>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent>
                    <ul className="mb-3 space-y-1">
                      {Object.entries(drawing.assignments).map(([giver, recipient]) => (
                        <li key={giver} className="text-sm">
                          <span className="font-medium">{giver}</span>
                          <span className="text-muted-foreground mx-2">→</span>
                          <span>{recipient}</span>
                        </li>
                      ))}
                    </ul>
                    <Button variant="destructive" size="sm" onClick={() => setDeleteId(drawing.id)}>
                      <Trash2 className="mr-1 size-4" />
                      Delete
                    </Button>
                  </AccordionContent>
                </AccordionItem>
              </motion.div>
            ))}
          </AnimatePresence>
        </Accordion>
      )}

      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Drawing?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently remove this drawing from your history. This action cannot be
              undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (deleteId) remove(deleteId)
                setDeleteId(null)
              }}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Dialog open={addDialogOpen} onOpenChange={setAddDialogOpen}>
        <DialogContent className="max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Add Past Drawing</DialogTitle>
            <DialogDescription>
              Enter the assignments from a previous gift exchange.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <Input
              value={newDrawingName}
              onChange={(e) => setNewDrawingName(e.target.value)}
              placeholder="Drawing name (e.g., Christmas 2023)"
            />
            <div className="space-y-2">
              {participants.map((p) => (
                <div key={p} className="flex items-center gap-2">
                  <span className="w-24 truncate text-sm font-medium">{p}</span>
                  <span className="text-muted-foreground">→</span>
                  <Input
                    value={newAssignments[p] ?? ''}
                    onChange={(e) =>
                      setNewAssignments((prev) => ({
                        ...prev,
                        [p]: e.target.value,
                      }))
                    }
                    placeholder="Recipient name"
                    className="flex-1"
                  />
                </div>
              ))}
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAddDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleAddDrawing}
              disabled={
                !newDrawingName.trim() || Object.values(newAssignments).every((v) => !v.trim())
              }
            >
              Add Drawing
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

import { useState, useRef } from 'react'
import { Settings, Trash2, Download, Upload } from 'lucide-react'
import { Button } from './ui/button'
import { Slider } from './ui/slider'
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
import { downloadExport, importData, readFileAsText } from '../lib/dataExport'

interface SettingsPanelProps {
  avoidPastDrawings: number
  setAvoidPastDrawings: (value: number) => void
  onClearAll: () => void
  drawingsCount: number
}

export function SettingsPanel({
  avoidPastDrawings,
  setAvoidPastDrawings,
  onClearAll,
  drawingsCount,
}: SettingsPanelProps) {
  const [clearDialogOpen, setClearDialogOpen] = useState(false)
  const [importDialogOpen, setImportDialogOpen] = useState(false)
  const [importError, setImportError] = useState<string | null>(null)
  const [pendingFile, setPendingFile] = useState<File | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleExport = () => {
    downloadExport()
  }

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setPendingFile(file)
      setImportError(null)
      setImportDialogOpen(true)
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const handleImportConfirm = async () => {
    if (!pendingFile) return

    try {
      const content = await readFileAsText(pendingFile)
      const result = importData(content)

      if (result.success) {
        setImportDialogOpen(false)
        setPendingFile(null)
        window.location.reload()
      } else {
        setImportError(result.error)
      }
    } catch {
      setImportError('Failed to read file')
    }
  }

  const handleImportCancel = () => {
    setImportDialogOpen(false)
    setPendingFile(null)
    setImportError(null)
  }

  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <Settings className="size-5" />
          <h3 className="font-medium">Draw Settings</h3>
        </div>

        <div className="space-y-3">
          <div className="flex justify-between text-sm">
            <span>Avoid past drawings</span>
            <span className="font-medium">
              {avoidPastDrawings === 0
                ? 'Disabled'
                : `Last ${avoidPastDrawings} drawing${avoidPastDrawings !== 1 ? 's' : ''}`}
            </span>
          </div>
          <Slider
            value={[avoidPastDrawings]}
            onValueChange={([value]) => setAvoidPastDrawings(value ?? 0)}
            min={0}
            max={Math.max(5, drawingsCount)}
            step={1}
          />
          <p className="text-muted-foreground text-xs">
            When drawing, avoid pairings that occurred in recent drawings. Set to 0 to ignore past
            history.
          </p>
        </div>
      </div>

      <div className="border-t pt-6">
        <h3 className="mb-3 font-medium">Backup & Restore</h3>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={handleExport}>
            <Download className="mr-2 size-4" />
            Export Data
          </Button>
          <Button variant="outline" onClick={() => fileInputRef.current?.click()}>
            <Upload className="mr-2 size-4" />
            Import Data
          </Button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json"
            onChange={handleFileSelect}
            className="hidden"
          />
        </div>
        <p className="text-muted-foreground mt-2 text-xs">
          Export your data as a JSON backup file, or import a previous backup.
        </p>
      </div>

      <div className="border-t pt-6">
        <h3 className="mb-3 font-medium">Danger Zone</h3>
        <Button variant="destructive" onClick={() => setClearDialogOpen(true)}>
          <Trash2 className="mr-2 size-4" />
          Clear All Data
        </Button>
        <p className="text-muted-foreground mt-2 text-xs">
          This will delete all participants, exclusions, and past drawings.
        </p>
      </div>

      <AlertDialog open={clearDialogOpen} onOpenChange={setClearDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Clear All Data?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete all participants, exclusion rules, and past drawings.
              This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                onClearAll()
                setClearDialogOpen(false)
              }}
            >
              Clear Everything
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={importDialogOpen} onOpenChange={setImportDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Import Backup?</AlertDialogTitle>
            <AlertDialogDescription>
              This will replace all your current data with the data from the backup file. This
              action cannot be undone.
              {pendingFile && (
                <span className="mt-2 block font-medium">File: {pendingFile.name}</span>
              )}
              {importError && (
                <span className="text-destructive mt-2 block font-medium">
                  Error: {importError}
                </span>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={handleImportCancel}>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleImportConfirm}>Import</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}

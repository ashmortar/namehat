import type { Drawing } from '../types'

const CURRENT_VERSION = 1

interface ExportData {
  version: number
  exportedAt: string
  data: {
    participants: string[]
    exclusions: [string, string][]
    drawings: Drawing[]
    settings: { avoidPastDrawings: number }
  }
}

const STORAGE_KEYS = {
  participants: 'namehat-participants',
  exclusions: 'namehat-exclusions',
  drawings: 'namehat-drawings',
  settings: 'namehat-settings',
}

export function exportData(): ExportData {
  const participants = JSON.parse(
    localStorage.getItem(STORAGE_KEYS.participants) ?? '[]'
  ) as string[]
  const exclusions = JSON.parse(localStorage.getItem(STORAGE_KEYS.exclusions) ?? '[]') as [
    string,
    string,
  ][]
  const drawings = JSON.parse(localStorage.getItem(STORAGE_KEYS.drawings) ?? '[]') as Drawing[]
  const settings = JSON.parse(
    localStorage.getItem(STORAGE_KEYS.settings) ?? '{"avoidPastDrawings":1}'
  ) as { avoidPastDrawings: number }

  return {
    version: CURRENT_VERSION,
    exportedAt: new Date().toISOString(),
    data: {
      participants,
      exclusions,
      drawings,
      settings,
    },
  }
}

export function downloadExport(): void {
  const data = exportData()
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `namehat-backup-${new Date().toISOString().split('T')[0]}.json`
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

type ImportResult = { success: true } | { success: false; error: string }

function isValidExportData(data: unknown): data is ExportData {
  if (typeof data !== 'object' || data === null) return false

  const obj = data as Record<string, unknown>

  if (typeof obj.version !== 'number') return false
  if (obj.version > CURRENT_VERSION) return false
  if (typeof obj.exportedAt !== 'string') return false
  if (typeof obj.data !== 'object' || obj.data === null) return false

  const innerData = obj.data as Record<string, unknown>

  if (!Array.isArray(innerData.participants)) return false
  if (!innerData.participants.every((p) => typeof p === 'string')) return false

  if (!Array.isArray(innerData.exclusions)) return false
  if (
    !innerData.exclusions.every(
      (e) =>
        Array.isArray(e) && e.length === 2 && typeof e[0] === 'string' && typeof e[1] === 'string'
    )
  ) {
    return false
  }

  if (!Array.isArray(innerData.drawings)) return false

  if (typeof innerData.settings !== 'object' || innerData.settings === null) return false
  const settings = innerData.settings as Record<string, unknown>
  if (typeof settings.avoidPastDrawings !== 'number') return false

  return true
}

export function importData(jsonString: string): ImportResult {
  let parsed: unknown
  try {
    parsed = JSON.parse(jsonString)
  } catch {
    return { success: false, error: 'Invalid JSON format' }
  }

  if (!isValidExportData(parsed)) {
    return { success: false, error: 'Invalid or incompatible backup file' }
  }

  localStorage.setItem(STORAGE_KEYS.participants, JSON.stringify(parsed.data.participants))
  localStorage.setItem(STORAGE_KEYS.exclusions, JSON.stringify(parsed.data.exclusions))
  localStorage.setItem(STORAGE_KEYS.drawings, JSON.stringify(parsed.data.drawings))
  localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(parsed.data.settings))

  return { success: true }
}

export function readFileAsText(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = () => reject(new Error('Failed to read file'))
    reader.readAsText(file)
  })
}

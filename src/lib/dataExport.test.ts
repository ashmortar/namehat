import { describe, it, expect, beforeEach, vi } from 'vitest'
import { importData, exportData } from './dataExport'

const mockLocalStorage = (() => {
  let store: Record<string, string> = {}
  return {
    getItem: vi.fn((key: string) => store[key] ?? null),
    setItem: vi.fn((key: string, value: string) => {
      store[key] = value
    }),
    clear: () => {
      store = {}
    },
  }
})()

Object.defineProperty(globalThis, 'localStorage', {
  value: mockLocalStorage,
})

describe('dataExport', () => {
  beforeEach(() => {
    mockLocalStorage.clear()
    vi.clearAllMocks()
  })

  describe('exportData', () => {
    it('exports data with correct structure', () => {
      mockLocalStorage.getItem.mockImplementation((key: string) => {
        const data: Record<string, string> = {
          'namehat-participants': JSON.stringify(['Alice', 'Bob']),
          'namehat-exclusions': JSON.stringify([['Alice', 'Bob']]),
          'namehat-drawings': JSON.stringify([]),
          'namehat-settings': JSON.stringify({ avoidPastDrawings: 2 }),
        }
        return data[key] ?? null
      })

      const result = exportData()

      expect(result.version).toBe(1)
      expect(result.exportedAt).toBeDefined()
      expect(result.data.participants).toEqual(['Alice', 'Bob'])
      expect(result.data.exclusions).toEqual([['Alice', 'Bob']])
      expect(result.data.drawings).toEqual([])
      expect(result.data.settings.avoidPastDrawings).toBe(2)
    })

    it('returns defaults when localStorage is empty', () => {
      mockLocalStorage.getItem.mockReturnValue(null)

      const result = exportData()

      expect(result.data.participants).toEqual([])
      expect(result.data.exclusions).toEqual([])
      expect(result.data.drawings).toEqual([])
      expect(result.data.settings.avoidPastDrawings).toBe(1)
    })
  })

  describe('importData', () => {
    it('imports valid data successfully', () => {
      const validData = {
        version: 1,
        exportedAt: '2024-01-01T00:00:00.000Z',
        data: {
          participants: ['Alice', 'Bob', 'Carol'],
          exclusions: [['Alice', 'Bob']],
          drawings: [],
          settings: { avoidPastDrawings: 1 },
        },
      }

      const result = importData(JSON.stringify(validData))

      expect(result.success).toBe(true)
      expect(mockLocalStorage.setItem).toHaveBeenCalledWith(
        'namehat-participants',
        JSON.stringify(['Alice', 'Bob', 'Carol'])
      )
      expect(mockLocalStorage.setItem).toHaveBeenCalledWith(
        'namehat-exclusions',
        JSON.stringify([['Alice', 'Bob']])
      )
    })

    it('rejects invalid JSON', () => {
      const result = importData('not valid json')

      expect(result.success).toBe(false)
      if (!result.success) {
        expect(result.error).toBe('Invalid JSON format')
      }
    })

    it('rejects data with missing version', () => {
      const invalidData = {
        exportedAt: '2024-01-01T00:00:00.000Z',
        data: {
          participants: [],
          exclusions: [],
          drawings: [],
          settings: { avoidPastDrawings: 1 },
        },
      }

      const result = importData(JSON.stringify(invalidData))

      expect(result.success).toBe(false)
      if (!result.success) {
        expect(result.error).toBe('Invalid or incompatible backup file')
      }
    })

    it('rejects data with future version', () => {
      const futureVersionData = {
        version: 999,
        exportedAt: '2024-01-01T00:00:00.000Z',
        data: {
          participants: [],
          exclusions: [],
          drawings: [],
          settings: { avoidPastDrawings: 1 },
        },
      }

      const result = importData(JSON.stringify(futureVersionData))

      expect(result.success).toBe(false)
      if (!result.success) {
        expect(result.error).toBe('Invalid or incompatible backup file')
      }
    })

    it('rejects data with invalid participants (not array)', () => {
      const invalidData = {
        version: 1,
        exportedAt: '2024-01-01T00:00:00.000Z',
        data: {
          participants: 'not an array',
          exclusions: [],
          drawings: [],
          settings: { avoidPastDrawings: 1 },
        },
      }

      const result = importData(JSON.stringify(invalidData))

      expect(result.success).toBe(false)
    })

    it('rejects data with invalid participants (non-string elements)', () => {
      const invalidData = {
        version: 1,
        exportedAt: '2024-01-01T00:00:00.000Z',
        data: {
          participants: [123, 456],
          exclusions: [],
          drawings: [],
          settings: { avoidPastDrawings: 1 },
        },
      }

      const result = importData(JSON.stringify(invalidData))

      expect(result.success).toBe(false)
    })

    it('rejects data with invalid exclusions format', () => {
      const invalidData = {
        version: 1,
        exportedAt: '2024-01-01T00:00:00.000Z',
        data: {
          participants: [],
          exclusions: [['Alice']],
          drawings: [],
          settings: { avoidPastDrawings: 1 },
        },
      }

      const result = importData(JSON.stringify(invalidData))

      expect(result.success).toBe(false)
    })

    it('rejects data with missing settings', () => {
      const invalidData = {
        version: 1,
        exportedAt: '2024-01-01T00:00:00.000Z',
        data: {
          participants: [],
          exclusions: [],
          drawings: [],
        },
      }

      const result = importData(JSON.stringify(invalidData))

      expect(result.success).toBe(false)
    })

    it('rejects data with invalid settings', () => {
      const invalidData = {
        version: 1,
        exportedAt: '2024-01-01T00:00:00.000Z',
        data: {
          participants: [],
          exclusions: [],
          drawings: [],
          settings: { avoidPastDrawings: 'not a number' },
        },
      }

      const result = importData(JSON.stringify(invalidData))

      expect(result.success).toBe(false)
    })
  })
})

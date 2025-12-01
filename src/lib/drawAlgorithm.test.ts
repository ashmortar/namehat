import { describe, it, expect } from 'vitest'
import { executeDraw } from './drawAlgorithm'
import type { Drawing } from '../types'

describe('executeDraw', () => {
  describe('basic functionality', () => {
    it('returns error when fewer than 2 participants', () => {
      const result = executeDraw({
        participants: ['Alice'],
        exclusions: [],
        pastDrawings: [],
      })

      expect(result.success).toBe(false)
      if (!result.success) {
        expect(result.error).toContain('at least 2 participants')
      }
    })

    it('creates valid assignments for 2 participants', () => {
      const result = executeDraw({
        participants: ['Alice', 'Bob'],
        exclusions: [],
        pastDrawings: [],
      })

      expect(result.success).toBe(true)
      if (result.success) {
        expect(result.result['Alice']).toBe('Bob')
        expect(result.result['Bob']).toBe('Alice')
      }
    })

    it('creates valid assignments for multiple participants', () => {
      const participants = ['Alice', 'Bob', 'Carol', 'Dave']
      const result = executeDraw({
        participants,
        exclusions: [],
        pastDrawings: [],
      })

      expect(result.success).toBe(true)
      if (result.success) {
        const givers = Object.keys(result.result)
        const recipients = Object.values(result.result)

        expect(givers.sort()).toEqual(participants.sort())
        expect(recipients.sort()).toEqual(participants.sort())

        for (const giver of givers) {
          expect(result.result[giver]).not.toBe(giver)
        }
      }
    })
  })

  describe('exclusion rules', () => {
    it('respects exclusion pairs', () => {
      const result = executeDraw({
        participants: ['Alice', 'Bob', 'Carol', 'Dave'],
        exclusions: [['Alice', 'Bob']],
        pastDrawings: [],
      })

      expect(result.success).toBe(true)
      if (result.success) {
        expect(result.result['Alice']).not.toBe('Bob')
        expect(result.result['Bob']).not.toBe('Alice')
      }
    })

    it('handles multiple exclusions', () => {
      const result = executeDraw({
        participants: ['Alice', 'Bob', 'Carol', 'Dave'],
        exclusions: [
          ['Alice', 'Bob'],
          ['Carol', 'Dave'],
        ],
        pastDrawings: [],
      })

      expect(result.success).toBe(true)
      if (result.success) {
        expect(result.result['Alice']).not.toBe('Bob')
        expect(result.result['Bob']).not.toBe('Alice')
        expect(result.result['Carol']).not.toBe('Dave')
        expect(result.result['Dave']).not.toBe('Carol')
      }
    })

    it('fails when exclusions make draw impossible', () => {
      const result = executeDraw({
        participants: ['Alice', 'Bob'],
        exclusions: [['Alice', 'Bob']],
        pastDrawings: [],
      })

      expect(result.success).toBe(false)
      if (!result.success) {
        expect(result.error).toContain('Could not find a valid assignment')
      }
    })
  })

  describe('past drawing avoidance', () => {
    it('avoids pairings from past drawings', () => {
      const pastDrawing: Drawing = {
        id: '1',
        name: 'Last Year',
        date: '2023-12-01',
        assignments: {
          Alice: 'Bob',
          Bob: 'Carol',
          Carol: 'Dave',
          Dave: 'Alice',
        },
      }

      const result = executeDraw({
        participants: ['Alice', 'Bob', 'Carol', 'Dave'],
        exclusions: [],
        pastDrawings: [pastDrawing],
      })

      expect(result.success).toBe(true)
      if (result.success) {
        expect(result.result['Alice']).not.toBe('Bob')
        expect(result.result['Bob']).not.toBe('Carol')
        expect(result.result['Carol']).not.toBe('Dave')
        expect(result.result['Dave']).not.toBe('Alice')
      }
    })

    it('fails when past drawings make draw impossible', () => {
      const pastDrawings: Drawing[] = [
        {
          id: '1',
          name: 'Year 1',
          date: '2022-12-01',
          assignments: { Alice: 'Bob', Bob: 'Alice' },
        },
      ]

      const result = executeDraw({
        participants: ['Alice', 'Bob'],
        exclusions: [],
        pastDrawings,
      })

      expect(result.success).toBe(false)
    })
  })

  describe('no self-draws', () => {
    it('never assigns someone to themselves', () => {
      for (let i = 0; i < 10; i++) {
        const result = executeDraw({
          participants: ['Alice', 'Bob', 'Carol', 'Dave', 'Eve'],
          exclusions: [],
          pastDrawings: [],
        })

        expect(result.success).toBe(true)
        if (result.success) {
          for (const [giver, recipient] of Object.entries(result.result)) {
            expect(giver).not.toBe(recipient)
          }
        }
      }
    })
  })
})

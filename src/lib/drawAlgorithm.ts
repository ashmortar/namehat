import type { Drawing, DrawResult } from '../types'

interface DrawConstraints {
  participants: string[]
  exclusions: [string, string][]
  pastDrawings: Drawing[]
}

type DrawAttemptResult = { success: true; result: DrawResult } | { success: false; error: string }

function buildForbiddenPairs(constraints: DrawConstraints): Set<string> {
  const forbidden = new Set<string>()
  const { participants, exclusions, pastDrawings } = constraints

  for (const p of participants) {
    forbidden.add(`${p}->${p}`)
  }

  for (const [a, b] of exclusions) {
    forbidden.add(`${a}->${b}`)
    forbidden.add(`${b}->${a}`)
  }

  for (const drawing of pastDrawings) {
    for (const [giver, recipient] of Object.entries(drawing.assignments)) {
      forbidden.add(`${giver}->${recipient}`)
    }
  }

  return forbidden
}

function shuffle<T>(array: T[]): T[] {
  const result = [...array]
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[result[i], result[j]] = [result[j]!, result[i]!]
  }
  return result
}

function findAssignment(
  givers: string[],
  recipients: Set<string>,
  forbidden: Set<string>,
  current: DrawResult
): DrawResult | null {
  if (givers.length === 0) {
    return current
  }

  const giver = givers[0]!
  const remainingGivers = givers.slice(1)

  const validRecipients = shuffle(
    Array.from(recipients).filter((r) => !forbidden.has(`${giver}->${r}`))
  )

  for (const recipient of validRecipients) {
    const newRecipients = new Set(recipients)
    newRecipients.delete(recipient)

    const result = findAssignment(remainingGivers, newRecipients, forbidden, {
      ...current,
      [giver]: recipient,
    })

    if (result) {
      return result
    }
  }

  return null
}

export function executeDraw(constraints: DrawConstraints): DrawAttemptResult {
  const { participants } = constraints

  if (participants.length < 2) {
    return {
      success: false,
      error: 'Need at least 2 participants to draw names.',
    }
  }

  const forbidden = buildForbiddenPairs(constraints)

  const giversByConstraint = [...participants].sort((a, b) => {
    const aValid = participants.filter((p) => !forbidden.has(`${a}->${p}`)).length
    const bValid = participants.filter((p) => !forbidden.has(`${b}->${p}`)).length
    return aValid - bValid
  })

  const result = findAssignment(giversByConstraint, new Set(participants), forbidden, {})

  if (result) {
    return { success: true, result }
  }

  return {
    success: false,
    error:
      'Could not find a valid assignment. Try removing some exclusions or reducing the number of past drawings to avoid.',
  }
}

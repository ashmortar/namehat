export interface Drawing {
  id: string
  name: string
  date: string
  assignments: Record<string, string>
}

export interface AppData {
  participants: string[]
  exclusions: [string, string][]
  drawings: Drawing[]
  settings: { avoidPastDrawings: number }
}

export type DrawResult = Record<string, string>

export interface DrawState {
  result: DrawResult | null
  error: string | null
}

export type RevealMode = 'sequential' | 'all'

export interface RevealState {
  mode: RevealMode
  currentIndex: number
  isRevealed: boolean
}

export const DEFAULT_APP_DATA: AppData = {
  participants: [],
  exclusions: [],
  drawings: [],
  settings: { avoidPastDrawings: 1 },
}

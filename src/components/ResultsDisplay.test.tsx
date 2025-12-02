import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '../test/utils'
import { ResultsDisplay } from './ResultsDisplay'
import type { RevealMode } from '../types'

vi.mock('canvas-confetti', () => ({
  default: vi.fn(),
}))

describe('ResultsDisplay', () => {
  const mockOnSave = vi.fn()
  const mockOnDiscard = vi.fn()
  const mockSetMode = vi.fn()
  const mockReveal = vi.fn()
  const mockNext = vi.fn()
  const mockPrevious = vi.fn()
  const mockReset = vi.fn()

  const mockResult = {
    Alice: 'Bob',
    Bob: 'Carol',
    Carol: 'Alice',
  }

  const createRevealProps = (overrides = {}) => ({
    mode: 'sequential' as RevealMode,
    setMode: mockSetMode,
    currentIndex: 0,
    currentGiver: 'Alice',
    displayedGiver: 'Alice',
    currentRecipient: 'Bob',
    isRevealed: false,
    isTransitioning: false,
    reveal: mockReveal,
    next: mockNext,
    previous: mockPrevious,
    reset: mockReset,
    isFirst: true,
    isLast: false,
    total: 3,
    ...overrides,
  })

  const defaultProps = {
    result: mockResult,
    reveal: createRevealProps(),
    onSave: mockOnSave,
    onDiscard: mockOnDiscard,
  }

  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('mode toggle', () => {
    it('renders both mode toggle buttons', () => {
      render(<ResultsDisplay {...defaultProps} />)

      expect(screen.getByRole('button', { name: /one at a time/i })).toBeInTheDocument()
      expect(screen.getByRole('button', { name: /show all/i })).toBeInTheDocument()
    })

    it('calls setMode when Show All is clicked', async () => {
      const { user } = render(<ResultsDisplay {...defaultProps} />)

      await user.click(screen.getByRole('button', { name: /show all/i }))

      expect(mockSetMode).toHaveBeenCalledWith('all')
    })

    it('calls setMode and reset when One at a Time is clicked', async () => {
      const { user } = render(
        <ResultsDisplay
          {...defaultProps}
          reveal={createRevealProps({ mode: 'all' as RevealMode })}
        />
      )

      await user.click(screen.getByRole('button', { name: /one at a time/i }))

      expect(mockSetMode).toHaveBeenCalledWith('sequential')
      expect(mockReset).toHaveBeenCalled()
    })
  })

  describe('sequential mode', () => {
    it('shows current giver name', () => {
      render(<ResultsDisplay {...defaultProps} />)

      expect(screen.getByText('Alice')).toBeInTheDocument()
    })

    it('shows progress indicator', () => {
      render(<ResultsDisplay {...defaultProps} />)

      expect(screen.getByText('1 of 3')).toBeInTheDocument()
    })

    it('shows tap to reveal message when not revealed', () => {
      render(<ResultsDisplay {...defaultProps} />)

      expect(screen.getByText(/tap to see who you're giving to/i)).toBeInTheDocument()
    })

    it('shows recipient when revealed', () => {
      render(
        <ResultsDisplay {...defaultProps} reveal={createRevealProps({ isRevealed: true })} />
      )

      expect(screen.getByText('Bob')).toBeInTheDocument()
      expect(screen.getAllByText(/you're giving to/i).length).toBeGreaterThan(0)
    })

    it('previous button disabled when on first person', () => {
      render(<ResultsDisplay {...defaultProps} reveal={createRevealProps({ isFirst: true })} />)

      const buttons = screen.getAllByRole('button')
      const prevButton = buttons.find(
        (btn) => btn.querySelector('svg')?.classList.contains('lucide-chevron-left')
      )
      expect(prevButton).toBeDisabled()
    })

    it('next button disabled when on last person and revealed', () => {
      render(
        <ResultsDisplay
          {...defaultProps}
          reveal={createRevealProps({ isLast: true, isRevealed: true })}
        />
      )

      const buttons = screen.getAllByRole('button')
      const nextButton = buttons.find(
        (btn) => btn.querySelector('svg')?.classList.contains('lucide-chevron-right')
      )
      expect(nextButton).toBeDisabled()
    })
  })

  describe('all mode', () => {
    const allModeProps = {
      ...defaultProps,
      reveal: createRevealProps({ mode: 'all' as RevealMode }),
    }

    it('shows all assignments as list items', () => {
      render(<ResultsDisplay {...allModeProps} />)

      const listItems = screen.getAllByRole('listitem')
      expect(listItems).toHaveLength(3)
      expect(listItems[0]).toHaveTextContent('Alice')
      expect(listItems[0]).toHaveTextContent('Bob')
      expect(listItems[1]).toHaveTextContent('Bob')
      expect(listItems[1]).toHaveTextContent('Carol')
      expect(listItems[2]).toHaveTextContent('Carol')
      expect(listItems[2]).toHaveTextContent('Alice')
    })
  })

  describe('save and discard', () => {
    it('calls onDiscard when Discard button clicked', async () => {
      const { user } = render(<ResultsDisplay {...defaultProps} />)

      await user.click(screen.getByRole('button', { name: /discard/i }))

      expect(mockOnDiscard).toHaveBeenCalled()
    })

    it('opens save dialog when Save Drawing clicked', async () => {
      const { user } = render(<ResultsDisplay {...defaultProps} />)

      await user.click(screen.getByRole('button', { name: /save drawing/i }))

      expect(screen.getByRole('dialog')).toBeInTheDocument()
      expect(screen.getByText(/give this drawing a name/i)).toBeInTheDocument()
    })

    it('can save with name via dialog', async () => {
      const { user } = render(<ResultsDisplay {...defaultProps} />)

      await user.click(screen.getByRole('button', { name: /save drawing/i }))
      await user.type(screen.getByPlaceholderText(/christmas 2024/i), 'Holiday Party')
      await user.click(screen.getByRole('button', { name: /^save$/i }))

      expect(mockOnSave).toHaveBeenCalledWith('Holiday Party')
    })

    it('save button in dialog is disabled with empty name', async () => {
      const { user } = render(<ResultsDisplay {...defaultProps} />)

      await user.click(screen.getByRole('button', { name: /save drawing/i }))

      const saveButton = screen.getByRole('button', { name: /^save$/i })
      expect(saveButton).toBeDisabled()
    })
  })
})

import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '../test/utils'
import { DrawButton } from './DrawButton'

describe('DrawButton', () => {
  const mockOnDraw = vi.fn()

  const defaultProps = {
    onDraw: mockOnDraw,
    disabled: false,
    error: null,
  }

  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders Draw Names button', () => {
    render(<DrawButton {...defaultProps} />)

    expect(screen.getByRole('button', { name: /draw names/i })).toBeInTheDocument()
  })

  it('calls onDraw when button is clicked', async () => {
    const { user } = render(<DrawButton {...defaultProps} />)

    await user.click(screen.getByRole('button', { name: /draw names/i }))

    expect(mockOnDraw).toHaveBeenCalledTimes(1)
  })

  describe('disabled state', () => {
    it('button is disabled when disabled prop is true', () => {
      render(<DrawButton {...defaultProps} disabled={true} />)

      expect(screen.getByRole('button', { name: /draw names/i })).toBeDisabled()
    })

    it('shows helper message when disabled and no error', () => {
      render(<DrawButton {...defaultProps} disabled={true} />)

      expect(screen.getByText('Need at least 2 participants to draw')).toBeInTheDocument()
    })

    it('does not show helper message when enabled', () => {
      render(<DrawButton {...defaultProps} disabled={false} />)

      expect(screen.queryByText('Need at least 2 participants to draw')).not.toBeInTheDocument()
    })

    it('does not call onDraw when disabled', async () => {
      const { user } = render(<DrawButton {...defaultProps} disabled={true} />)

      await user.click(screen.getByRole('button', { name: /draw names/i }))

      expect(mockOnDraw).not.toHaveBeenCalled()
    })
  })

  describe('error state', () => {
    it('displays error message when error prop is provided', () => {
      render(<DrawButton {...defaultProps} error="Could not find a valid assignment" />)

      expect(screen.getByText('Could not find a valid assignment')).toBeInTheDocument()
    })

    it('does not show disabled helper when error is present', () => {
      render(<DrawButton {...defaultProps} disabled={true} error="Some error" />)

      expect(screen.queryByText('Need at least 2 participants to draw')).not.toBeInTheDocument()
      expect(screen.getByText('Some error')).toBeInTheDocument()
    })

    it('does not show error when error is null', () => {
      render(<DrawButton {...defaultProps} error={null} />)

      expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    })
  })
})

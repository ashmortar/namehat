import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '../test/utils'
import { ParticipantList } from './ParticipantList'

describe('ParticipantList', () => {
  const mockAdd = vi.fn()
  const mockRemove = vi.fn()

  const defaultProps = {
    list: [] as string[],
    add: mockAdd,
    remove: mockRemove,
  }

  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('empty state', () => {
    it('renders empty state message when no participants', () => {
      render(<ParticipantList {...defaultProps} />)

      expect(screen.getByText('No participants yet')).toBeInTheDocument()
      expect(screen.getByText('Add some names to get started')).toBeInTheDocument()
    })

    it('does not show participant count when empty', () => {
      render(<ParticipantList {...defaultProps} />)

      expect(screen.queryByText(/participant/i)).not.toHaveTextContent(/\d+ participant/)
    })
  })

  describe('adding participants', () => {
    it('can add a participant via input and submit', async () => {
      mockAdd.mockReturnValue(true)
      const { user } = render(<ParticipantList {...defaultProps} />)

      const input = screen.getByLabelText('Participant name')
      const submitButton = screen.getByRole('button')
      await user.type(input, 'Alice')
      await user.click(submitButton)

      expect(mockAdd).toHaveBeenCalledWith('Alice')
    })

    it('can add a participant by pressing enter', async () => {
      mockAdd.mockReturnValue(true)
      const { user } = render(<ParticipantList {...defaultProps} />)

      const input = screen.getByLabelText('Participant name')
      await user.type(input, 'Bob{enter}')

      expect(mockAdd).toHaveBeenCalledWith('Bob')
    })

    it('clears input after successful add', async () => {
      mockAdd.mockReturnValue(true)
      const { user } = render(<ParticipantList {...defaultProps} />)

      const input = screen.getByLabelText('Participant name')
      await user.type(input, 'Carol{enter}')

      expect(input).toHaveValue('')
    })

    it('shows error for empty name submission', async () => {
      const { user } = render(<ParticipantList {...defaultProps} />)

      await user.click(screen.getByRole('button'))

      expect(screen.getByText('Name cannot be empty')).toBeInTheDocument()
      expect(mockAdd).not.toHaveBeenCalled()
    })

    it('shows error for duplicate name submission', async () => {
      mockAdd.mockReturnValue(false)
      const { user } = render(<ParticipantList {...defaultProps} />)

      const input = screen.getByLabelText('Participant name')
      await user.type(input, 'Alice{enter}')

      expect(screen.getByText('This name already exists')).toBeInTheDocument()
    })

    it('clears error when user starts typing', async () => {
      mockAdd.mockReturnValue(false)
      const { user } = render(<ParticipantList {...defaultProps} />)

      const input = screen.getByLabelText('Participant name')
      await user.type(input, 'Alice{enter}')
      expect(screen.getByText('This name already exists')).toBeInTheDocument()

      await user.type(input, 'B')
      expect(screen.queryByText('This name already exists')).not.toBeInTheDocument()
    })
  })

  describe('with participants', () => {
    it('renders list of participants', () => {
      render(<ParticipantList {...defaultProps} list={['Alice', 'Bob', 'Carol']} />)

      expect(screen.getByText('Alice')).toBeInTheDocument()
      expect(screen.getByText('Bob')).toBeInTheDocument()
      expect(screen.getByText('Carol')).toBeInTheDocument()
    })

    it('shows participant count', () => {
      render(<ParticipantList {...defaultProps} list={['Alice', 'Bob']} />)

      expect(screen.getByText('2 participants')).toBeInTheDocument()
    })

    it('shows singular participant count for one participant', () => {
      render(<ParticipantList {...defaultProps} list={['Alice']} />)

      expect(screen.getByText('1 participant')).toBeInTheDocument()
    })

    it('does not show empty state when participants exist', () => {
      render(<ParticipantList {...defaultProps} list={['Alice']} />)

      expect(screen.queryByText('No participants yet')).not.toBeInTheDocument()
    })
  })

  describe('removing participants', () => {
    it('can remove a participant by clicking remove button', async () => {
      const { user } = render(<ParticipantList {...defaultProps} list={['Alice', 'Bob']} />)

      await user.click(screen.getByRole('button', { name: 'Remove Alice' }))

      expect(mockRemove).toHaveBeenCalledWith('Alice')
    })
  })
})

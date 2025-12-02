import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '../test/utils'
import { ExclusionList } from './ExclusionList'

describe('ExclusionList', () => {
  const mockAdd = vi.fn()
  const mockRemove = vi.fn()

  const defaultProps = {
    participants: [] as string[],
    list: [] as [string, string][],
    add: mockAdd,
    remove: mockRemove,
  }

  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('insufficient participants', () => {
    it('shows message when no participants', () => {
      render(<ExclusionList {...defaultProps} participants={[]} />)

      expect(screen.getByText('Need at least 2 participants')).toBeInTheDocument()
      expect(screen.getByText('Add more participants first')).toBeInTheDocument()
    })

    it('shows message when only one participant', () => {
      render(<ExclusionList {...defaultProps} participants={['Alice']} />)

      expect(screen.getByText('Need at least 2 participants')).toBeInTheDocument()
    })

    it('does not show selects when insufficient participants', () => {
      render(<ExclusionList {...defaultProps} participants={['Alice']} />)

      expect(screen.queryByRole('combobox')).not.toBeInTheDocument()
    })
  })

  describe('with sufficient participants', () => {
    const withParticipants = {
      ...defaultProps,
      participants: ['Alice', 'Bob', 'Carol'],
    }

    it('renders two select dropdowns', () => {
      render(<ExclusionList {...withParticipants} />)

      const selects = screen.getAllByRole('combobox')
      expect(selects).toHaveLength(2)
    })

    it('shows empty state message when no exclusions', () => {
      render(<ExclusionList {...withParticipants} />)

      expect(screen.getByText('No exclusions set')).toBeInTheDocument()
      expect(screen.getByText('Anyone can draw anyone (except themselves)')).toBeInTheDocument()
    })

    it('add button is disabled when no selections made', () => {
      render(<ExclusionList {...withParticipants} />)

      const addButton = screen.getByRole('button')
      expect(addButton).toBeDisabled()
    })
  })

  describe('with exclusions', () => {
    const withExclusions = {
      ...defaultProps,
      participants: ['Alice', 'Bob', 'Carol'],
      list: [['Alice', 'Bob']] as [string, string][],
    }

    it('renders exclusion pairs', () => {
      render(<ExclusionList {...withExclusions} />)

      const listItems = screen.getAllByRole('listitem')
      expect(listItems).toHaveLength(1)
      expect(listItems[0]).toHaveTextContent('Alice')
      expect(listItems[0]).toHaveTextContent('Bob')
    })

    it('shows exclusion count', () => {
      render(<ExclusionList {...withExclusions} />)

      expect(screen.getByText(/1 exclusion.*bidirectional/)).toBeInTheDocument()
    })

    it('shows plural exclusion count', () => {
      render(
        <ExclusionList
          {...withExclusions}
          list={[
            ['Alice', 'Bob'],
            ['Carol', 'Alice'],
          ]}
        />
      )

      expect(screen.getByText(/2 exclusions.*bidirectional/)).toBeInTheDocument()
    })

    it('does not show empty state when exclusions exist', () => {
      render(<ExclusionList {...withExclusions} />)

      expect(screen.queryByText('No exclusions set')).not.toBeInTheDocument()
    })
  })

  describe('removing exclusions', () => {
    it('can remove an exclusion by clicking remove button', async () => {
      const { user } = render(
        <ExclusionList
          {...defaultProps}
          participants={['Alice', 'Bob', 'Carol']}
          list={[['Alice', 'Bob']]}
        />
      )

      await user.click(
        screen.getByRole('button', { name: /remove exclusion between alice and bob/i })
      )

      expect(mockRemove).toHaveBeenCalledWith(['Alice', 'Bob'])
    })
  })
})

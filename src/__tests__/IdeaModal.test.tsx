import React from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { IdeaModal } from '@/components/IdeaModal'

vi.mock('framer-motion', () => ({
  AnimatePresence: ({ children }: { children: React.ReactNode }) => children,
  motion: {
    div: ({ children, ...props }: Record<string, unknown>) => {
      const safeProps: Record<string, unknown> = {}
      for (const [key, val] of Object.entries(props)) {
        if (typeof val === 'string' || typeof val === 'number' || typeof val === 'boolean')
          safeProps[key] = val
      }
      return <div {...safeProps}>{children as React.ReactNode}</div>
    },
  },
}))

const defaultProps = {
  isOpen: true,
  onClose: vi.fn(),
  onSubmit: vi.fn().mockResolvedValue(undefined),
  toolId: 'tool-1',
  toolName: 'ChatGPT',
}

describe('IdeaModal', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('does not render modal content when isOpen=false', () => {
    render(<IdeaModal {...defaultProps} isOpen={false} />)

    expect(screen.queryByTestId('idea-modal')).not.toBeInTheDocument()
  })

  it('renders modal content when isOpen=true', () => {
    render(<IdeaModal {...defaultProps} />)

    expect(screen.getByTestId('idea-modal')).toBeInTheDocument()
    expect(screen.getByTestId('author-input')).toBeInTheDocument()
    expect(screen.getByTestId('idea-input')).toBeInTheDocument()
    expect(screen.getByTestId('category-select')).toBeInTheDocument()
    expect(screen.getByTestId('submit-idea-btn')).toBeInTheDocument()
  })

  it('character counter updates as user types in idea field', async () => {
    render(<IdeaModal {...defaultProps} />)

    const textarea = screen.getByTestId('idea-input')
    await userEvent.type(textarea, 'Hello')

    // 280 - 5 = 275
    expect(screen.getByTestId('char-counter')).toHaveTextContent('275 / 280')
  })

  it('submit button is disabled when fields are empty', () => {
    render(<IdeaModal {...defaultProps} />)

    expect(screen.getByTestId('submit-idea-btn')).toBeDisabled()
  })

  it('submit button is disabled when text exceeds 280 chars', async () => {
    render(<IdeaModal {...defaultProps} />)

    await userEvent.type(screen.getByTestId('author-input'), 'Alice')
    await userEvent.type(screen.getByTestId('idea-input'), 'a'.repeat(281))
    await userEvent.selectOptions(screen.getByTestId('category-select'), 'Workflow')

    expect(screen.getByTestId('submit-idea-btn')).toBeDisabled()
  })

  it('submit button is enabled when all fields are valid', async () => {
    render(<IdeaModal {...defaultProps} />)

    await userEvent.type(screen.getByTestId('author-input'), 'Alice')
    await userEvent.type(screen.getByTestId('idea-input'), 'A great idea')
    await userEvent.selectOptions(screen.getByTestId('category-select'), 'Workflow')

    expect(screen.getByTestId('submit-idea-btn')).toBeEnabled()
  })

  it('successful submission resets form and calls onClose', async () => {
    const onClose = vi.fn()
    const onSubmit = vi.fn().mockResolvedValue(undefined)
    render(<IdeaModal {...defaultProps} onClose={onClose} onSubmit={onSubmit} />)

    await userEvent.type(screen.getByTestId('author-input'), 'Alice')
    await userEvent.type(screen.getByTestId('idea-input'), 'A great idea')
    await userEvent.selectOptions(screen.getByTestId('category-select'), 'Workflow')
    await userEvent.click(screen.getByTestId('submit-idea-btn'))

    expect(onSubmit).toHaveBeenCalledOnce()
    expect(onClose).toHaveBeenCalledOnce()

    // Form should be reset — author-input should be empty
    expect(screen.getByTestId('author-input')).toHaveValue('')
    expect(screen.getByTestId('idea-input')).toHaveValue('')
  })

  it('character counter turns red (text-red-400) when ≤20 chars remaining', async () => {
    render(<IdeaModal {...defaultProps} />)

    // Type 261 chars → 280 - 261 = 19 remaining (≤20, turns red)
    await userEvent.type(screen.getByTestId('idea-input'), 'a'.repeat(261))

    const counter = screen.getByTestId('char-counter')
    expect(counter).toHaveTextContent('19 / 280')
    expect(counter).toHaveClass('text-red-400')
  })

  it('character counter is NOT red when more than 20 chars remain', async () => {
    render(<IdeaModal {...defaultProps} />)

    // Type 259 chars → 21 remaining (> 20, not red)
    await userEvent.type(screen.getByTestId('idea-input'), 'a'.repeat(259))

    const counter = screen.getByTestId('char-counter')
    expect(counter).toHaveTextContent('21 / 280')
    expect(counter).not.toHaveClass('text-red-400')
  })
})

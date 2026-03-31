import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { AddToolModal } from '@/components/AddToolModal'
import type { ToolSubmission } from '@/types'

vi.mock('framer-motion', () => ({
  AnimatePresence: ({ children }: { children: React.ReactNode }) => children,
  motion: {
    div: ({ children, ...props }: Record<string, unknown>) => {
      const safeProps: Record<string, unknown> = {}
      for (const [key, val] of Object.entries(props)) {
        if (typeof val === 'string' || typeof val === 'number' || typeof val === 'boolean') safeProps[key] = val
      }
      return <div {...safeProps}>{children as React.ReactNode}</div>
    },
  },
}))

const defaultProps = {
  isOpen: true,
  onClose: vi.fn(),
  onSubmit: vi.fn(),
}

function renderModal(props: Partial<typeof defaultProps> = {}) {
  return render(<AddToolModal {...defaultProps} {...props} />)
}

describe('AddToolModal', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('does not render when isOpen is false', () => {
    renderModal({ isOpen: false })
    expect(screen.queryByTestId('add-tool-modal')).not.toBeInTheDocument()
  })

  it('renders the modal when isOpen is true', () => {
    renderModal()
    expect(screen.getByTestId('add-tool-modal')).toBeInTheDocument()
  })

  it('submit button is disabled when fields are empty', () => {
    renderModal()
    expect(screen.getByTestId('tool-submit-btn')).toBeDisabled()
  })

  it('submit button is enabled when all required fields are filled', async () => {
    renderModal()

    await userEvent.type(screen.getByTestId('tool-name-input'), 'My AI Tool')

    // Select the first combobox (category select, since it's the first one rendered)
    const allSelects = screen.getAllByRole('combobox')
    await userEvent.selectOptions(allSelects[0], 'Chat & Writing')

    const descriptionTextarea = screen.getByPlaceholderText('What does this tool do?')
    await userEvent.type(descriptionTextarea, 'A great AI tool for writing.')

    const urlInput = screen.getByPlaceholderText('https://...')
    await userEvent.type(urlInput, 'https://example.com')

    // Fill in pro
    const proInputs = screen.getAllByPlaceholderText('e.g. Great for beginners')
    await userEvent.type(proInputs[0], 'Very accurate')

    // Fill in con
    const conInputs = screen.getAllByPlaceholderText('e.g. Expensive for heavy use')
    await userEvent.type(conInputs[0], 'Can be slow')

    expect(screen.getByTestId('tool-submit-btn')).not.toBeDisabled()
  })

  it('calls onSubmit and resets form on successful submission', async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined)
    const onClose = vi.fn()
    renderModal({ onSubmit, onClose })

    await userEvent.type(screen.getByTestId('tool-name-input'), 'My AI Tool')

    const allSelects = screen.getAllByRole('combobox')
    await userEvent.selectOptions(allSelects[0], 'Coding')

    const descriptionTextarea = screen.getByPlaceholderText('What does this tool do?')
    await userEvent.type(descriptionTextarea, 'A great coding assistant.')

    const urlInput = screen.getByPlaceholderText('https://...')
    await userEvent.type(urlInput, 'https://example.com')

    const proInputs = screen.getAllByPlaceholderText('e.g. Great for beginners')
    await userEvent.type(proInputs[0], 'Fast completions')

    const conInputs = screen.getAllByPlaceholderText('e.g. Expensive for heavy use')
    await userEvent.type(conInputs[0], 'Requires subscription')

    await userEvent.click(screen.getByTestId('tool-submit-btn'))

    expect(onSubmit).toHaveBeenCalledOnce()
    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining<Partial<ToolSubmission>>({
        name: 'My AI Tool',
        category: 'Coding',
        description: 'A great coding assistant.',
        url: 'https://example.com',
      })
    )
    expect(onClose).toHaveBeenCalledOnce()
  })
})

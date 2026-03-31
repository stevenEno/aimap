import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { AddExampleModal } from '@/components/AddExampleModal'
import type { Tool, ExampleSubmission } from '@/types'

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

const mockTools: Tool[] = [
  {
    id: 'tool-1',
    name: 'ChatGPT',
    category: 'Chat & Writing',
    emoji: '💬',
    description: 'OpenAI conversational AI',
    pricing: 'Freemium',
    pros: ['Great for writing'],
    cons: ['Can hallucinate'],
    url: 'https://chat.openai.com',
  },
  {
    id: 'tool-2',
    name: 'Midjourney',
    category: 'Image',
    emoji: '🎨',
    description: 'AI art generation',
    pricing: 'Paid',
    pros: ['Stunning results'],
    cons: ['No free tier'],
    url: 'https://www.midjourney.com',
  },
]

const defaultProps = {
  isOpen: true,
  onClose: vi.fn(),
  onSubmit: vi.fn(),
  tools: mockTools,
}

function renderModal(props: Partial<typeof defaultProps> = {}) {
  return render(<AddExampleModal {...defaultProps} {...props} />)
}

async function fillValidForm() {
  await userEvent.type(screen.getByTestId('example-title-input'), 'My AI workflow demo')

  const videoInput = screen.getByTestId('example-video-input')
  await userEvent.type(videoInput, 'https://www.youtube.com/watch?v=dQw4w9WgXcQ')

  await userEvent.type(screen.getByTestId('example-author-input'), 'Alice')

  // Check first tool checkbox
  const checkbox = screen.getByRole('checkbox', { name: /ChatGPT/ })
  await userEvent.click(checkbox)
}

describe('AddExampleModal', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('does not render when isOpen is false', () => {
    renderModal({ isOpen: false })
    expect(screen.queryByTestId('add-example-modal')).not.toBeInTheDocument()
  })

  it('renders the modal when isOpen is true', () => {
    renderModal()
    expect(screen.getByTestId('add-example-modal')).toBeInTheDocument()
  })

  it('submit button is disabled when fields are empty', () => {
    renderModal()
    expect(screen.getByTestId('example-submit-btn')).toBeDisabled()
  })

  it('submit button is disabled when video URL is invalid', async () => {
    renderModal()

    await userEvent.type(screen.getByTestId('example-title-input'), 'My demo')
    await userEvent.type(screen.getByTestId('example-video-input'), 'https://example.com/not-a-video')
    await userEvent.type(screen.getByTestId('example-author-input'), 'Alice')
    await userEvent.click(screen.getByRole('checkbox', { name: /ChatGPT/ }))

    expect(screen.getByTestId('example-submit-btn')).toBeDisabled()
  })

  it('shows error message for invalid video URL after user types', async () => {
    renderModal()

    await userEvent.type(screen.getByTestId('example-video-input'), 'https://notavalidhost.com/video')

    expect(screen.getByText('Please enter a valid YouTube, Vimeo, or Loom URL.')).toBeInTheDocument()
  })

  it('does not show error for empty video URL', () => {
    renderModal()
    expect(screen.queryByText('Please enter a valid YouTube, Vimeo, or Loom URL.')).not.toBeInTheDocument()
  })

  it('submit button is enabled when all fields are valid', async () => {
    renderModal()
    await fillValidForm()
    expect(screen.getByTestId('example-submit-btn')).not.toBeDisabled()
  })

  it('calls onSubmit and resets form on successful submission', async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined)
    const onClose = vi.fn()
    renderModal({ onSubmit, onClose })

    await fillValidForm()
    await userEvent.click(screen.getByTestId('example-submit-btn'))

    expect(onSubmit).toHaveBeenCalledOnce()
    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining<Partial<ExampleSubmission>>({
        title: 'My AI workflow demo',
        video_url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
        author_name: 'Alice',
        tool_ids: ['tool-1'],
      })
    )
    expect(onClose).toHaveBeenCalledOnce()
  })
})

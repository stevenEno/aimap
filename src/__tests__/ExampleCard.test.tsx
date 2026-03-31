import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { ExampleCard } from '@/components/ExampleCard'
import type { Example, Tool } from '@/types'

const mockTool: Tool = {
  id: 'tool-1',
  name: 'ChatGPT',
  category: 'Chat & Writing',
  emoji: '💬',
  description: 'OpenAI conversational AI',
  pricing: 'Freemium',
  pros: ['Great for writing'],
  cons: ['Can hallucinate'],
  url: 'https://chat.openai.com',
}

const mockExample: Example = {
  id: 'example-1',
  title: 'Build a chatbot in 10 minutes',
  description: 'A quick demo of building a chatbot with ChatGPT.',
  video_url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
  author_name: 'Alice',
  upvotes: 7,
  created_at: new Date().toISOString(),
  tools: [mockTool],
}

function renderCard(props: Partial<Parameters<typeof ExampleCard>[0]> = {}) {
  const defaults = {
    example: mockExample,
    onUpvote: vi.fn(),
    isUpvoted: false,
  }
  return render(
    <MemoryRouter>
      <ExampleCard {...defaults} {...props} />
    </MemoryRouter>
  )
}

describe('ExampleCard', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders title, description, and author name', () => {
    renderCard()

    expect(screen.getByTestId('example-card')).toBeInTheDocument()
    expect(screen.getByText('Build a chatbot in 10 minutes')).toBeInTheDocument()
    expect(screen.getByText('A quick demo of building a chatbot with ChatGPT.')).toBeInTheDocument()
    expect(screen.getByText('Alice')).toBeInTheDocument()
  })

  it('renders tool tags as links', () => {
    renderCard()

    const link = screen.getByRole('link', { name: /ChatGPT/ })
    expect(link).toBeInTheDocument()
    expect(link).toHaveAttribute('href', expect.stringContaining('ChatGPT'))
  })

  it('shows upvote count', () => {
    renderCard()

    expect(screen.getByTestId('example-upvote-count')).toHaveTextContent('7')
  })

  it('calls onUpvote handler when not upvoted', async () => {
    const onUpvote = vi.fn()
    renderCard({ onUpvote, isUpvoted: false })

    await userEvent.click(screen.getByTestId('example-upvote-btn'))

    expect(onUpvote).toHaveBeenCalledOnce()
    expect(onUpvote).toHaveBeenCalledWith('example-1')
  })

  it('upvote button is disabled when isUpvoted is true', () => {
    renderCard({ isUpvoted: true })

    expect(screen.getByTestId('example-upvote-btn')).toBeDisabled()
  })

  it('does not call onUpvote when already upvoted', async () => {
    const onUpvote = vi.fn()
    renderCard({ onUpvote, isUpvoted: true })

    await userEvent.click(screen.getByTestId('example-upvote-btn'))

    expect(onUpvote).not.toHaveBeenCalled()
  })
})

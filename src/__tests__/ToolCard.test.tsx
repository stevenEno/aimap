import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { ToolCard } from '@/components/ToolCard'
import type { Tool, Idea } from '@/types'

const baseTool: Tool = {
  id: 'tool-1',
  name: 'ChatGPT',
  category: 'Chat & Writing',
  emoji: '💬',
  description: 'A powerful language model for writing and chat.',
  pricing: 'Freemium',
  pros: ['Very capable', 'Easy to use'],
  cons: ['Can hallucinate', 'Rate limits'],
  url: 'https://chat.openai.com',
}

const baseIdea: Idea = {
  id: 'idea-1',
  tool_id: 'tool-1',
  author_name: 'Bob',
  idea_text: 'Draft emails with it',
  category_tag: 'Workflow',
  upvotes: 3,
  created_at: new Date().toISOString(),
}

const defaultProps = {
  tool: baseTool,
  ideas: [],
  onAddIdea: vi.fn(),
  onUpvote: vi.fn(),
  upvotedIds: new Set<string>(),
  ideaCategoryFilter: null,
}

describe('ToolCard', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders tool name, description, and pricing badge', () => {
    render(<MemoryRouter><ToolCard {...defaultProps} /></MemoryRouter>)

    expect(screen.getByTestId('tool-card')).toBeInTheDocument()
    expect(screen.getByText('ChatGPT')).toBeInTheDocument()
    expect(screen.getByText('A powerful language model for writing and chat.')).toBeInTheDocument()
    expect(screen.getByText('Freemium')).toBeInTheDocument()
  })

  it('renders pros prefixed with ✅', () => {
    render(<MemoryRouter><ToolCard {...defaultProps} /></MemoryRouter>)

    expect(screen.getByText('✅ Very capable')).toBeInTheDocument()
    expect(screen.getByText('✅ Easy to use')).toBeInTheDocument()
  })

  it('renders cons prefixed with ⚠️', () => {
    render(<MemoryRouter><ToolCard {...defaultProps} /></MemoryRouter>)

    expect(screen.getByText('⚠️ Can hallucinate')).toBeInTheDocument()
    expect(screen.getByText('⚠️ Rate limits')).toBeInTheDocument()
  })

  it('visit link has correct href', () => {
    render(<MemoryRouter><ToolCard {...defaultProps} /></MemoryRouter>)

    const link = screen.getByTestId('visit-link')
    expect(link).toHaveAttribute('href', 'https://chat.openai.com')
  })

  it('"+" button calls onAddIdea with tool.id', async () => {
    const onAddIdea = vi.fn()
    render(<MemoryRouter><ToolCard {...defaultProps} onAddIdea={onAddIdea} /></MemoryRouter>)

    await userEvent.click(screen.getByTestId('add-idea-btn'))

    expect(onAddIdea).toHaveBeenCalledOnce()
    expect(onAddIdea).toHaveBeenCalledWith('tool-1')
  })

  it('shows empty state message when ideas array is empty', () => {
    render(<MemoryRouter><ToolCard {...defaultProps} ideas={[]} /></MemoryRouter>)

    expect(screen.getByTestId('empty-ideas')).toHaveTextContent('Be the first to share an idea! 💡')
  })

  it('renders idea cards when ideas are provided', () => {
    render(<MemoryRouter><ToolCard {...defaultProps} ideas={[baseIdea]} /></MemoryRouter>)

    expect(screen.queryByTestId('empty-ideas')).not.toBeInTheDocument()
    expect(screen.getByTestId('idea-card')).toBeInTheDocument()
    expect(screen.getByText('Draft emails with it')).toBeInTheDocument()
  })

  it('renders "View Examples" link with correct href when exampleCount > 0', () => {
    render(<MemoryRouter><ToolCard {...defaultProps} exampleCount={3} /></MemoryRouter>)

    const link = screen.getByTestId('view-examples-link')
    expect(link).toBeInTheDocument()
    expect(link).toHaveAttribute('href', '/examples?tool=tool-1')
    expect(link).toHaveTextContent('View Examples (3)')
  })

  it('does not render "View Examples" link when exampleCount is 0', () => {
    render(<MemoryRouter><ToolCard {...defaultProps} exampleCount={0} /></MemoryRouter>)

    expect(screen.queryByTestId('view-examples-link')).not.toBeInTheDocument()
  })

  it('does not render "View Examples" link when exampleCount is not provided', () => {
    render(<MemoryRouter><ToolCard {...defaultProps} /></MemoryRouter>)

    expect(screen.queryByTestId('view-examples-link')).not.toBeInTheDocument()
  })
})

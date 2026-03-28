import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { IdeaCard } from '@/components/IdeaCard'
import type { Idea } from '@/types'

const baseIdea: Idea = {
  id: 'idea-1',
  tool_id: 'tool-1',
  author_name: 'Alice',
  idea_text: 'Use it to automate daily reports',
  category_tag: 'Workflow',
  upvotes: 7,
  created_at: new Date(Date.now() - 5 * 60 * 1000).toISOString(),
}

describe('IdeaCard', () => {
  it('renders author name, idea text, category tag, and upvote count', () => {
    render(<IdeaCard idea={baseIdea} onUpvote={vi.fn()} isUpvoted={false} />)

    expect(screen.getByTestId('idea-card')).toBeInTheDocument()
    expect(screen.getByText('Alice')).toBeInTheDocument()
    expect(screen.getByText('Use it to automate daily reports')).toBeInTheDocument()
    expect(screen.getByText('Workflow')).toBeInTheDocument()
    expect(screen.getByTestId('upvote-count')).toHaveTextContent('7')
  })

  it('calls onUpvote with the correct idea id when button is clicked and not upvoted', async () => {
    const onUpvote = vi.fn()
    render(<IdeaCard idea={baseIdea} onUpvote={onUpvote} isUpvoted={false} />)

    await userEvent.click(screen.getByTestId('upvote-btn'))

    expect(onUpvote).toHaveBeenCalledOnce()
    expect(onUpvote).toHaveBeenCalledWith('idea-1')
  })

  it('upvote button is disabled when isUpvoted=true', () => {
    render(<IdeaCard idea={baseIdea} onUpvote={vi.fn()} isUpvoted={true} />)

    expect(screen.getByTestId('upvote-btn')).toBeDisabled()
  })

  it('does not call onUpvote when button is disabled (isUpvoted=true)', async () => {
    const onUpvote = vi.fn()
    render(<IdeaCard idea={baseIdea} onUpvote={onUpvote} isUpvoted={true} />)

    await userEvent.click(screen.getByTestId('upvote-btn'))

    expect(onUpvote).not.toHaveBeenCalled()
  })
})

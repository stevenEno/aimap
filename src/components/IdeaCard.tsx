import { IDEA_CARD_COLORS, IDEA_CATEGORY_CLASSES } from '@/lib/constants'
import type { Idea } from '@/types'

interface IdeaCardProps {
  idea: Idea
  onUpvote: (ideaId: string) => void
  isUpvoted: boolean
}

function getRotateClass(id: string): string {
  const hash = id.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0)
  const index = (hash % 5) + 1
  return `sticky-rotate-${index}`
}

function relativeTime(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  const days = Math.floor(hrs / 24)
  return `${days}d ago`
}

export function IdeaCard({ idea, onUpvote, isUpvoted }: IdeaCardProps) {
  const rotateClass = getRotateClass(idea.id)
  const cardColors = IDEA_CARD_COLORS[idea.category_tag]
  const tagClasses = IDEA_CATEGORY_CLASSES[idea.category_tag]

  return (
    <div
      data-testid="idea-card"
      className={`${rotateClass} ${cardColors} border rounded-xl p-4 shadow-md flex flex-col gap-2 transition-transform hover:scale-[1.02]`}
    >
      <p className="text-text-primary text-sm leading-relaxed">{idea.idea_text}</p>

      <div className="flex items-center justify-between gap-2 mt-auto pt-2">
        <div className="flex flex-col gap-1">
          <span className="text-text-secondary text-xs font-medium">{idea.author_name}</span>
          <span className="text-text-muted text-xs">{relativeTime(idea.created_at)}</span>
        </div>

        <div className="flex items-center gap-2">
          <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${tagClasses}`}>
            {idea.category_tag}
          </span>
          <button
            data-testid="upvote-btn"
            onClick={() => !isUpvoted && onUpvote(idea.id)}
            disabled={isUpvoted}
            className={`flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-medium transition-colors ${
              isUpvoted
                ? 'opacity-50 cursor-not-allowed bg-bg-secondary text-text-muted'
                : 'bg-bg-secondary text-text-secondary hover:text-text-primary hover:bg-border'
            }`}
          >
            👍
            <span data-testid="upvote-count">{idea.upvotes}</span>
          </button>
        </div>
      </div>
    </div>
  )
}

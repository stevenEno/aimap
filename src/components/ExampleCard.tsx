import { Link } from 'react-router-dom'
import { VideoEmbed } from '@/components/VideoEmbed'
import { CATEGORY_CLASSES } from '@/lib/constants'
import type { Example } from '@/types'

interface ExampleCardProps {
  example: Example
  onUpvote: (exampleId: string) => void
  isUpvoted: boolean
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

export function ExampleCard({ example, onUpvote, isUpvoted }: ExampleCardProps) {
  return (
    <div
      data-testid="example-card"
      className="bg-bg-card border border-border rounded-2xl overflow-hidden flex flex-col"
    >
      <VideoEmbed url={example.video_url} title={example.title} />

      <div className="p-4 flex flex-col gap-3 flex-1">
        <div>
          <h3 className="text-text-primary font-semibold text-base leading-snug">{example.title}</h3>
          {example.description && (
            <p className="text-text-secondary text-sm mt-1 leading-relaxed">{example.description}</p>
          )}
        </div>

        {example.tools && example.tools.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {example.tools.map((tool) => (
              <Link
                key={tool.id}
                to={`/?search=${encodeURIComponent(tool.name)}`}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium border transition-opacity hover:opacity-80 ${CATEGORY_CLASSES[tool.category]}`}
              >
                <span>{tool.emoji}</span>
                <span>{tool.name}</span>
              </Link>
            ))}
          </div>
        )}

        <div className="flex items-center justify-between gap-2 mt-auto pt-1">
          <div className="flex flex-col gap-0.5">
            <span className="text-text-secondary text-xs font-medium">{example.author_name}</span>
            <span className="text-text-muted text-xs">{relativeTime(example.created_at)}</span>
          </div>

          <button
            data-testid="example-upvote-btn"
            onClick={() => !isUpvoted && onUpvote(example.id)}
            disabled={isUpvoted}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${
              isUpvoted
                ? 'opacity-50 cursor-not-allowed bg-bg-secondary text-text-muted'
                : 'bg-bg-secondary text-text-secondary hover:text-text-primary hover:bg-border'
            }`}
          >
            👍
            <span data-testid="example-upvote-count">{example.upvotes}</span>
          </button>
        </div>
      </div>
    </div>
  )
}

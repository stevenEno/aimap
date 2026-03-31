import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CATEGORY_COLORS, CATEGORY_CLASSES, PRICING_CLASSES } from '@/lib/constants'
import { IdeaCard } from '@/components/IdeaCard'
import { IdeaCategoryFilter } from '@/components/IdeaCategoryFilter'
import type { Tool, Idea, IdeaCategory } from '@/types'

interface ToolCardProps {
  tool: Tool
  ideas: Idea[]
  onAddIdea: (toolId: string) => void
  onUpvote: (ideaId: string) => void
  upvotedIds: Set<string>
  ideaCategoryFilter: IdeaCategory | null
  exampleCount?: number
}

export function ToolCard({
  tool,
  ideas,
  onAddIdea,
  onUpvote,
  upvotedIds,
  ideaCategoryFilter,
  exampleCount = 0,
}: ToolCardProps) {
  const [localCategoryFilter, setLocalCategoryFilter] = useState<IdeaCategory | null>(
    ideaCategoryFilter
  )

  const borderColor = CATEGORY_COLORS[tool.category]
  const categoryClasses = CATEGORY_CLASSES[tool.category]
  const pricingClasses = PRICING_CLASSES[tool.pricing]

  const filteredIdeas =
    localCategoryFilter
      ? ideas.filter((idea) => idea.category_tag === localCategoryFilter)
      : ideas

  return (
    <div
      data-testid="tool-card"
      className="bg-bg-card rounded-2xl border border-border border-l-4 flex flex-col gap-4 p-5"
      style={{ borderLeftColor: borderColor }}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="text-3xl leading-none">{tool.emoji}</span>
          <div>
            <h3 className="text-text-primary font-semibold text-base leading-tight">{tool.name}</h3>
            <span
              className={`inline-block mt-1 px-2 py-0.5 rounded-full text-xs font-medium border ${categoryClasses}`}
            >
              {tool.category}
            </span>
          </div>
        </div>
        <span className={`shrink-0 px-2.5 py-1 rounded-full text-xs font-medium ${pricingClasses}`}>
          {tool.pricing}
        </span>
      </div>

      {/* Description */}
      <p className="text-text-secondary text-sm leading-relaxed">{tool.description}</p>

      {/* Pros / Cons */}
      <div className="grid grid-cols-2 gap-3">
        <div className="flex flex-col gap-1">
          {tool.pros.map((pro, i) => (
            <p key={i} className="text-text-secondary text-xs leading-snug">
              ✅ {pro}
            </p>
          ))}
        </div>
        <div className="flex flex-col gap-1">
          {tool.cons.map((con, i) => (
            <p key={i} className="text-text-secondary text-xs leading-snug">
              ⚠️ {con}
            </p>
          ))}
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2">
        <a
          data-testid="visit-link"
          href={tool.url}
          target="_blank"
          rel="noopener noreferrer"
          className="flex-1 text-center py-2 px-4 rounded-xl bg-bg-secondary border border-border text-text-secondary text-sm font-medium hover:text-text-primary hover:border-text-muted transition-colors"
        >
          Visit Tool →
        </a>
        <button
          data-testid="add-idea-btn"
          onClick={() => onAddIdea(tool.id)}
          className="py-2 px-4 rounded-xl bg-accent-chat/20 border border-accent-chat/40 text-accent-chat text-sm font-medium hover:bg-accent-chat/30 transition-colors"
        >
          + Idea
        </button>
      </div>

      {exampleCount > 0 && (
        <Link
          to={`/examples?tool=${tool.id}`}
          className="text-accent-research text-sm font-medium hover:underline"
          data-testid="view-examples-link"
        >
          View Examples ({exampleCount}) →
        </Link>
      )}

      {/* Ideas section */}
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <h4 className="text-text-secondary text-xs font-semibold uppercase tracking-wide">
            Ideas ({ideas.length})
          </h4>
        </div>

        {ideas.length > 0 && (
          <IdeaCategoryFilter
            activeCategory={localCategoryFilter}
            onSelect={setLocalCategoryFilter}
          />
        )}

        {filteredIdeas.length === 0 && ideas.length === 0 ? (
          <p data-testid="empty-ideas" className="text-text-muted text-sm text-center py-4">
            Be the first to share an idea! 💡
          </p>
        ) : filteredIdeas.length === 0 ? (
          <p className="text-text-muted text-sm text-center py-3">
            No ideas in this category yet.
          </p>
        ) : (
          <div className="columns-1 sm:columns-2 gap-3 space-y-3">
            {filteredIdeas.map((idea) => (
              <div key={idea.id} className="break-inside-avoid">
                <IdeaCard
                  idea={idea}
                  onUpvote={onUpvote}
                  isUpvoted={upvotedIds.has(idea.id)}
                />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

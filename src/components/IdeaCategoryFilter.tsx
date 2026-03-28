import { IDEA_CATEGORIES, IDEA_CATEGORY_CLASSES } from '@/lib/constants'
import type { IdeaCategory } from '@/types'

interface IdeaCategoryFilterProps {
  activeCategory: IdeaCategory | null
  onSelect: (cat: IdeaCategory | null) => void
}

export function IdeaCategoryFilter({ activeCategory, onSelect }: IdeaCategoryFilterProps) {
  return (
    <div className="flex gap-1.5 flex-wrap">
      <button
        onClick={() => onSelect(null)}
        className={`px-2.5 py-1 rounded-full text-xs font-medium border transition-colors ${
          activeCategory === null
            ? 'bg-bg-secondary text-text-primary border-text-muted'
            : 'bg-bg-secondary text-text-muted border-border hover:border-text-muted'
        }`}
      >
        All
      </button>
      {IDEA_CATEGORIES.map((cat) => (
        <button
          key={cat}
          onClick={() => onSelect(cat)}
          className={`px-2.5 py-1 rounded-full text-xs font-medium transition-colors ${
            activeCategory === cat
              ? IDEA_CATEGORY_CLASSES[cat]
              : 'bg-bg-secondary text-text-muted border border-border hover:border-text-muted'
          }`}
        >
          {cat}
        </button>
      ))}
    </div>
  )
}

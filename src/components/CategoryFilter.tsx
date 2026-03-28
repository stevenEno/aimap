import { CATEGORY_CLASSES } from '@/lib/constants'
import type { ToolCategory } from '@/types'

interface CategoryFilterProps {
  categories: ToolCategory[]
  activeCategory: ToolCategory | null
  onSelect: (cat: ToolCategory | null) => void
}

export function CategoryFilter({ categories, activeCategory, onSelect }: CategoryFilterProps) {
  return (
    <div
      data-testid="category-filter"
      className="flex gap-2 overflow-x-auto pb-1 scrollbar-none"
    >
      <button
        data-testid="category-btn-all"
        onClick={() => onSelect(null)}
        className={`shrink-0 px-4 py-1.5 rounded-full text-sm font-medium border transition-colors ${
          activeCategory === null
            ? 'bg-accent-chat/20 text-accent-chat border-accent-chat'
            : 'bg-bg-secondary text-text-secondary border-border hover:border-text-muted'
        }`}
      >
        All
      </button>
      {categories.map((cat) => (
        <button
          key={cat}
          data-testid={`category-btn-${cat}`}
          onClick={() => onSelect(cat)}
          className={`shrink-0 px-4 py-1.5 rounded-full text-sm font-medium border transition-colors ${
            activeCategory === cat
              ? `bg-bg-secondary ${CATEGORY_CLASSES[cat]} border`
              : 'bg-bg-secondary text-text-secondary border-border hover:border-text-muted'
          }`}
        >
          {cat}
        </button>
      ))}
    </div>
  )
}

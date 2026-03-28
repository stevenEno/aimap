import { useEffect, useState } from 'react'
import { Toaster, toast } from 'react-hot-toast'
import { getTools, getAllIdeas, submitIdea, upvoteIdea } from '@/lib/api'
import { getUpvotedIds } from '@/lib/session'
import { CATEGORIES } from '@/lib/constants'
import { SearchBar } from '@/components/SearchBar'
import { CategoryFilter } from '@/components/CategoryFilter'
import { ToolCard } from '@/components/ToolCard'
import { IdeaModal } from '@/components/IdeaModal'
import type { Tool, Idea, IdeaSubmission, ToolCategory } from '@/types'

export function App() {
  const [tools, setTools] = useState<Tool[]>([])
  const [ideasMap, setIdeasMap] = useState<Map<string, Idea[]>>(new Map())
  const [upvotedIds, setUpvotedIds] = useState<Set<string>>(new Set())
  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState<ToolCategory | null>(null)
  const [selectedToolId, setSelectedToolId] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function init() {
      try {
        const [fetchedTools, fetchedIdeas] = await Promise.all([getTools(), getAllIdeas()])
        setTools(fetchedTools)

        const map = new Map<string, Idea[]>()
        for (const tool of fetchedTools) {
          map.set(tool.id, [])
        }
        for (const idea of fetchedIdeas) {
          const existing = map.get(idea.tool_id) ?? []
          map.set(idea.tool_id, [...existing, idea])
        }
        setIdeasMap(map)
        setUpvotedIds(getUpvotedIds())
      } catch {
        toast.error('Failed to load data. Please refresh.')
      } finally {
        setLoading(false)
      }
    }
    void init()
  }, [])

  const filteredTools = tools.filter((tool) => {
    const q = search.toLowerCase()
    const matchesSearch =
      q === '' ||
      tool.name.toLowerCase().includes(q) ||
      tool.description.toLowerCase().includes(q) ||
      tool.category.toLowerCase().includes(q)
    const matchesCategory = categoryFilter === null || tool.category === categoryFilter
    return matchesSearch && matchesCategory
  })

  const selectedTool = selectedToolId ? tools.find((t) => t.id === selectedToolId) ?? null : null

  async function handleSubmitIdea(submission: IdeaSubmission) {
    const newIdea = await submitIdea(submission)
    setIdeasMap((prev) => {
      const next = new Map(prev)
      const existing = next.get(submission.tool_id) ?? []
      next.set(submission.tool_id, [newIdea, ...existing])
      return next
    })
    toast.success('Idea shared! 💡')
  }

  async function handleUpvote(ideaId: string) {
    const result = await upvoteIdea(ideaId)
    if (!result.success) return

    setUpvotedIds((prev) => new Set([...prev, ideaId]))
    setIdeasMap((prev) => {
      const next = new Map(prev)
      for (const [toolId, ideas] of next) {
        const idx = ideas.findIndex((i) => i.id === ideaId)
        if (idx !== -1) {
          const updated = [...ideas]
          updated[idx] = { ...updated[idx], upvotes: result.newCount }
          next.set(toolId, updated)
          break
        }
      }
      return next
    })
  }

  return (
    <div className="min-h-screen bg-bg-primary text-text-primary">
      <Toaster
        position="bottom-right"
        toastOptions={{
          style: {
            background: 'var(--color-bg-card)',
            color: 'var(--color-text-primary)',
            border: '1px solid var(--color-border)',
          },
        }}
      />

      {/* Header */}
      <header className="border-b border-border bg-bg-secondary/60 backdrop-blur sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4">
          <h1 className="text-2xl font-bold text-text-primary">AI Tool Map 🗺️</h1>
          <p className="text-text-muted text-sm mt-0.5">
            Discover AI tools and share how you use them
          </p>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 flex flex-col gap-6">
        {/* Controls */}
        <div className="flex flex-col gap-3">
          <SearchBar value={search} onChange={setSearch} />
          <CategoryFilter
            categories={CATEGORIES}
            activeCategory={categoryFilter}
            onSelect={setCategoryFilter}
          />
        </div>

        {/* Tool grid */}
        {loading ? (
          <div className="text-center py-20 text-text-muted">Loading tools...</div>
        ) : filteredTools.length === 0 ? (
          <div className="text-center py-20 text-text-muted">
            No tools match your search. Try adjusting the filters.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredTools.map((tool) => (
              <ToolCard
                key={tool.id}
                tool={tool}
                ideas={ideasMap.get(tool.id) ?? []}
                onAddIdea={(toolId) => setSelectedToolId(toolId)}
                onUpvote={handleUpvote}
                upvotedIds={upvotedIds}
                ideaCategoryFilter={null}
              />
            ))}
          </div>
        )}
      </main>

      {selectedTool && (
        <IdeaModal
          isOpen={selectedToolId !== null}
          onClose={() => setSelectedToolId(null)}
          onSubmit={handleSubmitIdea}
          toolId={selectedTool.id}
          toolName={selectedTool.name}
        />
      )}
    </div>
  )
}

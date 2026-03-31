import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { toast } from 'react-hot-toast'
import { getTools, getAllIdeas, submitIdea, upvoteIdea, submitTool, getExampleToolLinks } from '@/lib/api'
import { getUpvotedIds } from '@/lib/session'
import { CATEGORIES } from '@/lib/constants'
import { SearchBar } from '@/components/SearchBar'
import { CategoryFilter } from '@/components/CategoryFilter'
import { ToolCard } from '@/components/ToolCard'
import { IdeaModal } from '@/components/IdeaModal'
import { AddToolModal } from '@/components/AddToolModal'
import type { Tool, Idea, IdeaSubmission, ToolSubmission, ToolCategory } from '@/types'

export function ToolMapPage() {
  const [searchParams] = useSearchParams()

  const [tools, setTools] = useState<Tool[]>([])
  const [ideasMap, setIdeasMap] = useState<Map<string, Idea[]>>(new Map())
  const [upvotedIds, setUpvotedIds] = useState<Set<string>>(new Set())
  const [search, setSearch] = useState(() => searchParams.get('search') ?? '')
  const [categoryFilter, setCategoryFilter] = useState<ToolCategory | null>(null)
  const [selectedToolId, setSelectedToolId] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [showAddToolModal, setShowAddToolModal] = useState(false)
  const [exampleCounts, setExampleCounts] = useState<Map<string, number>>(new Map())

  useEffect(() => {
    async function init() {
      try {
        const [fetchedTools, fetchedIdeas, counts] = await Promise.all([
          getTools(),
          getAllIdeas(),
          getExampleToolLinks(),
        ])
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
        setExampleCounts(counts)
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

  async function handleSubmitTool(submission: ToolSubmission) {
    const newTool = await submitTool(submission)
    setTools((prev) => [newTool, ...prev])
    setIdeasMap((prev) => {
      const next = new Map(prev)
      next.set(newTool.id, [])
      return next
    })
    toast.success('Tool added!')
  }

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
    <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 flex flex-col gap-6">
      {/* Controls */}
      <div className="flex flex-col gap-3">
        <div className="flex items-center gap-3">
          <div className="flex-1">
            <SearchBar value={search} onChange={setSearch} />
          </div>
          <button
            onClick={() => setShowAddToolModal(true)}
            className="shrink-0 px-4 py-2 rounded-xl text-sm font-medium bg-accent-chat/20 text-accent-chat hover:bg-accent-chat/30 transition-colors"
          >
            + Add Tool
          </button>
        </div>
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
              exampleCount={exampleCounts.get(tool.id) ?? 0}
            />
          ))}
        </div>
      )}

      {selectedTool && (
        <IdeaModal
          isOpen={selectedToolId !== null}
          onClose={() => setSelectedToolId(null)}
          onSubmit={handleSubmitIdea}
          toolId={selectedTool.id}
          toolName={selectedTool.name}
        />
      )}

      <AddToolModal
        isOpen={showAddToolModal}
        onClose={() => setShowAddToolModal(false)}
        onSubmit={handleSubmitTool}
      />
    </main>
  )
}

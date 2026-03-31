import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { toast } from 'react-hot-toast'
import { getTools, getExamples, submitExample, upvoteExample } from '@/lib/api'
import { getExampleUpvotedIds } from '@/lib/session'
import { SearchBar } from '@/components/SearchBar'
import { ExampleCard } from '@/components/ExampleCard'
import { AddExampleModal } from '@/components/AddExampleModal'
import type { Tool, Example, ExampleSubmission } from '@/types'

export function ExamplesPage() {
  const [searchParams] = useSearchParams()

  const [tools, setTools] = useState<Tool[]>([])
  const [examples, setExamples] = useState<Example[]>([])
  const [upvotedIds, setUpvotedIds] = useState<Set<string>>(new Set())
  const [search, setSearch] = useState('')
  const [toolFilter, setToolFilter] = useState<string | null>(
    () => searchParams.get('tool')
  )
  const [showAddModal, setShowAddModal] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function init() {
      try {
        const [fetchedTools, fetchedExamples] = await Promise.all([
          getTools(),
          getExamples(),
        ])
        setTools(fetchedTools)
        setExamples(fetchedExamples)
        setUpvotedIds(getExampleUpvotedIds())
      } catch {
        toast.error('Failed to load examples. Please refresh.')
      } finally {
        setLoading(false)
      }
    }
    void init()
  }, [])

  const filteredExamples = examples.filter((ex) => {
    const q = search.toLowerCase()
    const matchesSearch =
      q === '' ||
      ex.title.toLowerCase().includes(q) ||
      ex.description.toLowerCase().includes(q) ||
      (ex.tools ?? []).some((t) => t.name.toLowerCase().includes(q))

    const matchesTool =
      toolFilter === null ||
      (ex.tools ?? []).some((t) => t.id === toolFilter)

    return matchesSearch && matchesTool
  })

  const filteredToolName = toolFilter
    ? tools.find((t) => t.id === toolFilter)?.name ?? null
    : null

  async function handleSubmitExample(submission: ExampleSubmission) {
    const newExample = await submitExample(submission)
    const linkedTools = tools.filter((t) => submission.tool_ids.includes(t.id))
    setExamples((prev) => [{ ...newExample, tools: linkedTools }, ...prev])
    toast.success('Example shared!')
  }

  async function handleUpvote(exampleId: string) {
    const result = await upvoteExample(exampleId)
    if (!result.success) return

    setUpvotedIds((prev) => new Set([...prev, exampleId]))
    setExamples((prev) =>
      prev.map((ex) =>
        ex.id === exampleId ? { ...ex, upvotes: result.newCount } : ex
      )
    )
  }

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 flex flex-col gap-6">
      <div className="flex flex-col gap-3">
        <div className="flex items-center gap-3">
          <div className="flex-1">
            <SearchBar value={search} onChange={setSearch} />
          </div>
          <button
            onClick={() => setShowAddModal(true)}
            className="shrink-0 px-4 py-2 rounded-xl text-sm font-medium bg-accent-research/20 text-accent-research hover:bg-accent-research/30 transition-colors"
            data-testid="add-example-btn"
          >
            + Add Example
          </button>
        </div>

        {/* Tool filter pills */}
        <div className="flex gap-2 overflow-x-auto pb-1">
          <button
            onClick={() => setToolFilter(null)}
            className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
              toolFilter === null
                ? 'bg-accent-chat/20 text-accent-chat'
                : 'bg-bg-secondary text-text-secondary hover:text-text-primary'
            }`}
          >
            All Tools
          </button>
          {tools.map((tool) => (
            <button
              key={tool.id}
              onClick={() => setToolFilter(tool.id === toolFilter ? null : tool.id)}
              className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                toolFilter === tool.id
                  ? 'bg-accent-chat/20 text-accent-chat'
                  : 'bg-bg-secondary text-text-secondary hover:text-text-primary'
              }`}
            >
              {tool.emoji} {tool.name}
            </button>
          ))}
        </div>

        {filteredToolName && (
          <div className="flex items-center gap-2">
            <span className="text-text-muted text-sm">
              Filtered by: <span className="text-text-primary font-medium">{filteredToolName}</span>
            </span>
            <button
              onClick={() => setToolFilter(null)}
              className="text-text-muted hover:text-text-primary text-xs"
            >
              Clear
            </button>
          </div>
        )}
      </div>

      {loading ? (
        <div className="text-center py-20 text-text-muted">Loading examples...</div>
      ) : filteredExamples.length === 0 ? (
        <div className="text-center py-20 text-text-muted">
          {examples.length === 0
            ? 'No examples yet. Be the first to share one!'
            : 'No examples match your filters.'}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredExamples.map((example) => (
            <ExampleCard
              key={example.id}
              example={example}
              onUpvote={handleUpvote}
              isUpvoted={upvotedIds.has(example.id)}
            />
          ))}
        </div>
      )}

      <AddExampleModal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        onSubmit={handleSubmitExample}
        tools={tools}
      />
    </main>
  )
}

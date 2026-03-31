import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { MAX_EXAMPLE_TITLE_LENGTH, MAX_EXAMPLE_DESCRIPTION_LENGTH } from '@/lib/constants'
import { isValidVideoUrl } from '@/lib/video'
import type { ExampleSubmission, Tool } from '@/types'

interface AddExampleModalProps {
  isOpen: boolean
  onClose: () => void
  onSubmit: (submission: ExampleSubmission) => Promise<void>
  tools: Tool[]
}

const EMPTY_FORM = {
  title: '',
  description: '',
  video_url: '',
  author_name: '',
  tool_ids: [] as string[],
}

export function AddExampleModal({ isOpen, onClose, onSubmit, tools }: AddExampleModalProps) {
  const [form, setForm] = useState(EMPTY_FORM)
  const [submitting, setSubmitting] = useState(false)

  const titleCharsLeft = MAX_EXAMPLE_TITLE_LENGTH - form.title.length
  const descCharsLeft = MAX_EXAMPLE_DESCRIPTION_LENGTH - form.description.length
  const isTitleOverLimit = titleCharsLeft < 0
  const isDescOverLimit = descCharsLeft < 0

  const videoTouched = form.video_url.length > 0
  const videoValid = videoTouched && isValidVideoUrl(form.video_url)
  const showVideoError = videoTouched && !videoValid

  const isValid =
    form.title.trim().length > 0 &&
    !isTitleOverLimit &&
    !isDescOverLimit &&
    videoValid &&
    form.author_name.trim().length > 0 &&
    form.tool_ids.length > 0

  function toggleTool(toolId: string) {
    setForm((f) => ({
      ...f,
      tool_ids: f.tool_ids.includes(toolId)
        ? f.tool_ids.filter((id) => id !== toolId)
        : [...f.tool_ids, toolId],
    }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!isValid || submitting) return
    setSubmitting(true)
    try {
      await onSubmit({
        title: form.title.trim(),
        description: form.description.trim(),
        video_url: form.video_url.trim(),
        author_name: form.author_name.trim(),
        tool_ids: form.tool_ids,
      })
      setForm(EMPTY_FORM)
      onClose()
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
            onClick={onClose}
          />
          <motion.div
            key="modal"
            data-testid="add-example-modal"
            initial={{ opacity: 0, scale: 0.95, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 16 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-bg-modal border border-border rounded-2xl w-full max-w-lg shadow-2xl flex flex-col max-h-[90vh]">
              <div className="flex items-center justify-between p-5 border-b border-border shrink-0">
                <h2 className="text-text-primary font-semibold text-lg">Add an Example</h2>
                <button
                  onClick={onClose}
                  className="text-text-muted hover:text-text-primary transition-colors p-1 rounded-lg hover:bg-bg-secondary"
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </button>
              </div>

              <form onSubmit={handleSubmit} className="p-5 flex flex-col gap-4 max-h-[80vh] overflow-y-auto">
                <div className="flex flex-col gap-1.5">
                  <label className="text-text-secondary text-sm font-medium">Title *</label>
                  <input
                    data-testid="example-title-input"
                    type="text"
                    value={form.title}
                    onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                    placeholder="What did you build or do with AI tools?"
                    className="bg-bg-secondary border border-border rounded-xl px-4 py-2.5 text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent-chat transition-colors text-sm"
                  />
                  <span
                    className={`text-xs text-right tabular-nums ${
                      isTitleOverLimit ? 'text-red-400 font-semibold' : 'text-text-muted'
                    }`}
                  >
                    {titleCharsLeft} / {MAX_EXAMPLE_TITLE_LENGTH}
                  </span>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-text-secondary text-sm font-medium">Description</label>
                  <textarea
                    value={form.description}
                    onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                    placeholder="Optional — describe what's shown in the video..."
                    rows={3}
                    className="bg-bg-secondary border border-border rounded-xl px-4 py-2.5 text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent-chat transition-colors text-sm resize-none"
                  />
                  <span
                    className={`text-xs text-right tabular-nums ${
                      isDescOverLimit ? 'text-red-400 font-semibold' : 'text-text-muted'
                    }`}
                  >
                    {descCharsLeft} / {MAX_EXAMPLE_DESCRIPTION_LENGTH}
                  </span>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-text-secondary text-sm font-medium">Video URL *</label>
                  <input
                    data-testid="example-video-input"
                    type="url"
                    value={form.video_url}
                    onChange={(e) => setForm((f) => ({ ...f, video_url: e.target.value }))}
                    placeholder="YouTube, Vimeo, or Loom URL"
                    className={`bg-bg-secondary border rounded-xl px-4 py-2.5 text-text-primary placeholder:text-text-muted focus:outline-none transition-colors text-sm ${
                      showVideoError ? 'border-red-400 focus:border-red-400' : 'border-border focus:border-accent-chat'
                    }`}
                  />
                  {showVideoError && (
                    <span className="text-xs text-red-400">Please enter a valid YouTube, Vimeo, or Loom URL.</span>
                  )}
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-text-secondary text-sm font-medium">Author name *</label>
                  <input
                    data-testid="example-author-input"
                    type="text"
                    value={form.author_name}
                    onChange={(e) => setForm((f) => ({ ...f, author_name: e.target.value }))}
                    placeholder="e.g. Alex"
                    className="bg-bg-secondary border border-border rounded-xl px-4 py-2.5 text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent-chat transition-colors text-sm"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-text-secondary text-sm font-medium">
                    Tools used * <span className="text-text-muted font-normal">(select at least 1)</span>
                  </label>
                  <div className="bg-bg-secondary border border-border rounded-xl overflow-hidden max-h-48 overflow-y-auto">
                    {tools.length === 0 ? (
                      <p className="text-text-muted text-sm px-4 py-3">No tools available.</p>
                    ) : (
                      tools.map((tool) => {
                        const checked = form.tool_ids.includes(tool.id)
                        return (
                          <label
                            key={tool.id}
                            className={`flex items-center gap-3 px-4 py-2.5 cursor-pointer transition-colors hover:bg-border/40 ${
                              checked ? 'bg-border/20' : ''
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => toggleTool(tool.id)}
                              className="accent-accent-chat w-4 h-4 shrink-0"
                            />
                            <span className="text-base leading-none">{tool.emoji}</span>
                            <span className="text-text-primary text-sm">{tool.name}</span>
                          </label>
                        )
                      })
                    )}
                  </div>
                </div>

                <button
                  data-testid="example-submit-btn"
                  type="submit"
                  disabled={!isValid || submitting}
                  className="mt-1 py-2.5 px-6 rounded-xl bg-accent-chat text-white font-medium text-sm transition-opacity disabled:opacity-40 disabled:cursor-not-allowed hover:enabled:opacity-90"
                >
                  {submitting ? 'Submitting...' : 'Add Example'}
                </button>
              </form>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}

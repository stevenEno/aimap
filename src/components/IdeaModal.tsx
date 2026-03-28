'use client'

import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { IDEA_CATEGORIES, MAX_IDEA_LENGTH } from '@/lib/constants'
import type { IdeaSubmission, IdeaCategory } from '@/types'

interface IdeaModalProps {
  isOpen: boolean
  onClose: () => void
  onSubmit: (submission: IdeaSubmission) => Promise<void>
  toolId: string
  toolName: string
}

const EMPTY_FORM = {
  author_name: '',
  idea_text: '',
  category_tag: '' as IdeaCategory | '',
}

export function IdeaModal({ isOpen, onClose, onSubmit, toolId, toolName }: IdeaModalProps) {
  const [form, setForm] = useState(EMPTY_FORM)
  const [submitting, setSubmitting] = useState(false)

  const charsLeft = MAX_IDEA_LENGTH - form.idea_text.length
  const isNearLimit = charsLeft <= 20
  const isOverLimit = charsLeft < 0

  const isValid =
    form.author_name.trim().length > 0 &&
    form.idea_text.trim().length > 0 &&
    form.category_tag !== '' &&
    !isOverLimit

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!isValid || submitting) return
    setSubmitting(true)
    try {
      await onSubmit({
        tool_id: toolId,
        author_name: form.author_name.trim(),
        idea_text: form.idea_text.trim(),
        category_tag: form.category_tag as IdeaCategory,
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
            data-testid="idea-modal"
            initial={{ opacity: 0, scale: 0.95, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 16 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-bg-modal border border-border rounded-2xl w-full max-w-md shadow-2xl">
              <div className="flex items-center justify-between p-5 border-b border-border">
                <div>
                  <h2 className="text-text-primary font-semibold text-lg">Share an Idea</h2>
                  <p className="text-text-muted text-sm mt-0.5">for {toolName}</p>
                </div>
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

              <form onSubmit={handleSubmit} className="p-5 flex flex-col gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-text-secondary text-sm font-medium">Your name</label>
                  <input
                    data-testid="author-input"
                    type="text"
                    value={form.author_name}
                    onChange={(e) => setForm((f) => ({ ...f, author_name: e.target.value }))}
                    placeholder="e.g. Alex"
                    className="bg-bg-secondary border border-border rounded-xl px-4 py-2.5 text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent-chat transition-colors text-sm"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-text-secondary text-sm font-medium">Your idea</label>
                  <textarea
                    data-testid="idea-input"
                    value={form.idea_text}
                    onChange={(e) => setForm((f) => ({ ...f, idea_text: e.target.value }))}
                    placeholder="How would you use this tool? Share a workflow, tip, or creative use case..."
                    rows={4}
                    className="bg-bg-secondary border border-border rounded-xl px-4 py-2.5 text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent-chat transition-colors text-sm resize-none"
                  />
                  <span
                    data-testid="char-counter"
                    className={`text-xs text-right tabular-nums ${
                      isOverLimit
                        ? 'text-red-400 font-semibold'
                        : isNearLimit
                        ? 'text-red-400'
                        : 'text-text-muted'
                    }`}
                  >
                    {charsLeft} / {MAX_IDEA_LENGTH}
                  </span>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-text-secondary text-sm font-medium">Category</label>
                  <select
                    data-testid="category-select"
                    value={form.category_tag}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, category_tag: e.target.value as IdeaCategory }))
                    }
                    className="bg-bg-secondary border border-border rounded-xl px-4 py-2.5 text-text-primary focus:outline-none focus:border-accent-chat transition-colors text-sm appearance-none"
                  >
                    <option value="" disabled>Select a category...</option>
                    {IDEA_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  data-testid="submit-idea-btn"
                  type="submit"
                  disabled={!isValid || submitting}
                  className="mt-1 py-2.5 px-6 rounded-xl bg-accent-chat text-white font-medium text-sm transition-opacity disabled:opacity-40 disabled:cursor-not-allowed hover:enabled:opacity-90"
                >
                  {submitting ? 'Submitting...' : 'Share Idea'}
                </button>
              </form>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}

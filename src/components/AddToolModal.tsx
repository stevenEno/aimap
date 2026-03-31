import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { CATEGORIES } from '@/lib/constants'
import { DynamicListInput } from '@/components/DynamicListInput'
import type { ToolSubmission, ToolCategory, PricingTier } from '@/types'

interface AddToolModalProps {
  isOpen: boolean
  onClose: () => void
  onSubmit: (submission: ToolSubmission) => Promise<void>
}

const EMPTY_FORM = {
  name: '',
  category: '' as ToolCategory | '',
  emoji: '',
  description: '',
  pricing: 'Free' as PricingTier,
  pros: [''],
  cons: [''],
  url: '',
}

export function AddToolModal({ isOpen, onClose, onSubmit }: AddToolModalProps) {
  const [form, setForm] = useState(EMPTY_FORM)
  const [submitting, setSubmitting] = useState(false)

  const hasValidPros = form.pros.some((p) => p.trim().length > 0)
  const hasValidCons = form.cons.some((c) => c.trim().length > 0)

  const isValid =
    form.name.trim().length > 0 &&
    form.description.trim().length > 0 &&
    form.url.trim().length > 0 &&
    form.category !== '' &&
    hasValidPros &&
    hasValidCons

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!isValid || submitting) return
    setSubmitting(true)
    try {
      await onSubmit({
        name: form.name.trim(),
        category: form.category as ToolCategory,
        emoji: form.emoji.trim() || '🤖',
        description: form.description.trim(),
        pricing: form.pricing,
        pros: form.pros.filter((p) => p.trim().length > 0),
        cons: form.cons.filter((c) => c.trim().length > 0),
        url: form.url.trim(),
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
            data-testid="add-tool-modal"
            initial={{ opacity: 0, scale: 0.95, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 16 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-bg-modal border border-border rounded-2xl w-full max-w-lg shadow-2xl flex flex-col max-h-[90vh]">
              <div className="flex items-center justify-between p-5 border-b border-border shrink-0">
                <h2 className="text-text-primary font-semibold text-lg">Add a Tool</h2>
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
                  <label className="text-text-secondary text-sm font-medium">Name *</label>
                  <input
                    data-testid="tool-name-input"
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                    placeholder="e.g. ChatGPT"
                    className="bg-bg-secondary border border-border rounded-xl px-4 py-2.5 text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent-chat transition-colors text-sm"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-text-secondary text-sm font-medium">Category *</label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm((f) => ({ ...f, category: e.target.value as ToolCategory }))}
                    className="bg-bg-secondary border border-border rounded-xl px-4 py-2.5 text-text-primary focus:outline-none focus:border-accent-chat transition-colors text-sm appearance-none"
                  >
                    <option value="" disabled>Select a category...</option>
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-text-secondary text-sm font-medium">Emoji</label>
                  <input
                    type="text"
                    value={form.emoji}
                    onChange={(e) => setForm((f) => ({ ...f, emoji: e.target.value }))}
                    placeholder="💬"
                    className="bg-bg-secondary border border-border rounded-xl px-4 py-2.5 text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent-chat transition-colors text-sm w-24"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-text-secondary text-sm font-medium">Description *</label>
                  <textarea
                    value={form.description}
                    onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                    placeholder="What does this tool do?"
                    rows={3}
                    className="bg-bg-secondary border border-border rounded-xl px-4 py-2.5 text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent-chat transition-colors text-sm resize-none"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-text-secondary text-sm font-medium">Pricing</label>
                  <select
                    value={form.pricing}
                    onChange={(e) => setForm((f) => ({ ...f, pricing: e.target.value as PricingTier }))}
                    className="bg-bg-secondary border border-border rounded-xl px-4 py-2.5 text-text-primary focus:outline-none focus:border-accent-chat transition-colors text-sm appearance-none"
                  >
                    <option value="Free">Free</option>
                    <option value="Freemium">Freemium</option>
                    <option value="Paid">Paid</option>
                  </select>
                </div>

                <DynamicListInput
                  label="Pros *"
                  items={form.pros}
                  onChange={(pros) => setForm((f) => ({ ...f, pros }))}
                  placeholder="e.g. Great for beginners"
                />

                <DynamicListInput
                  label="Cons *"
                  items={form.cons}
                  onChange={(cons) => setForm((f) => ({ ...f, cons }))}
                  placeholder="e.g. Expensive for heavy use"
                />

                <div className="flex flex-col gap-1.5">
                  <label className="text-text-secondary text-sm font-medium">URL *</label>
                  <input
                    type="url"
                    value={form.url}
                    onChange={(e) => setForm((f) => ({ ...f, url: e.target.value }))}
                    placeholder="https://..."
                    className="bg-bg-secondary border border-border rounded-xl px-4 py-2.5 text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent-chat transition-colors text-sm"
                  />
                </div>

                <button
                  data-testid="tool-submit-btn"
                  type="submit"
                  disabled={!isValid || submitting}
                  className="mt-1 py-2.5 px-6 rounded-xl bg-accent-chat text-white font-medium text-sm transition-opacity disabled:opacity-40 disabled:cursor-not-allowed hover:enabled:opacity-90"
                >
                  {submitting ? 'Submitting...' : 'Add Tool'}
                </button>
              </form>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}

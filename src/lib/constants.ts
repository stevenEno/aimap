import type { ToolCategory, IdeaCategory } from '@/types'

export const CATEGORIES: ToolCategory[] = [
  'Chat & Writing',
  'Image',
  'Video',
  'Music & Audio',
  'Coding',
  'Research',
  'Automation',
]

export const IDEA_CATEGORIES: IdeaCategory[] = [
  'Workflow',
  'Creative',
  'Business',
  'Education',
  'Personal',
]

export const CATEGORY_COLORS: Record<ToolCategory, string> = {
  'Chat & Writing': 'var(--color-accent-chat)',
  'Image': 'var(--color-accent-image)',
  'Video': 'var(--color-accent-video)',
  'Music & Audio': 'var(--color-accent-music)',
  'Coding': 'var(--color-accent-coding)',
  'Research': 'var(--color-accent-research)',
  'Automation': 'var(--color-accent-automation)',
}

export const CATEGORY_CLASSES: Record<ToolCategory, string> = {
  'Chat & Writing': 'border-accent-chat text-accent-chat',
  'Image': 'border-accent-image text-accent-image',
  'Video': 'border-accent-video text-accent-video',
  'Music & Audio': 'border-accent-music text-accent-music',
  'Coding': 'border-accent-coding text-accent-coding',
  'Research': 'border-accent-research text-accent-research',
  'Automation': 'border-accent-automation text-accent-automation',
}

export const IDEA_CATEGORY_CLASSES: Record<IdeaCategory, string> = {
  'Workflow': 'bg-idea-workflow/20 text-idea-workflow',
  'Creative': 'bg-idea-creative/20 text-idea-creative',
  'Business': 'bg-idea-business/20 text-idea-business',
  'Education': 'bg-idea-education/20 text-idea-education',
  'Personal': 'bg-idea-personal/20 text-idea-personal',
}

export const IDEA_CARD_COLORS: Record<IdeaCategory, string> = {
  'Workflow': 'bg-idea-workflow/10 border-idea-workflow/30',
  'Creative': 'bg-idea-creative/10 border-idea-creative/30',
  'Business': 'bg-idea-business/10 border-idea-business/30',
  'Education': 'bg-idea-education/10 border-idea-education/30',
  'Personal': 'bg-idea-personal/10 border-idea-personal/30',
}

export const PRICING_CLASSES: Record<string, string> = {
  'Free': 'bg-pricing-free/20 text-pricing-free',
  'Freemium': 'bg-pricing-freemium/20 text-pricing-freemium',
  'Paid': 'bg-pricing-paid/20 text-pricing-paid',
}

export const MAX_IDEA_LENGTH = 280

export const MAX_EXAMPLE_TITLE_LENGTH = 200
export const MAX_EXAMPLE_DESCRIPTION_LENGTH = 1000

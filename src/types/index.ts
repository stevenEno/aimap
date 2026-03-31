export type ToolCategory =
  | 'Chat & Writing'
  | 'Image'
  | 'Video'
  | 'Music & Audio'
  | 'Coding'
  | 'Research'
  | 'Automation'

export type PricingTier = 'Free' | 'Freemium' | 'Paid'

export type IdeaCategory = 'Workflow' | 'Creative' | 'Business' | 'Education' | 'Personal'

export interface Tool {
  id: string
  name: string
  category: ToolCategory
  emoji: string
  description: string
  pricing: PricingTier
  pros: string[]
  cons: string[]
  url: string
}

export interface Idea {
  id: string
  tool_id: string
  author_name: string
  idea_text: string
  category_tag: IdeaCategory
  upvotes: number
  created_at: string
}

export interface IdeaSubmission {
  tool_id: string
  author_name: string
  idea_text: string
  category_tag: IdeaCategory
}

export interface Example {
  id: string
  title: string
  description: string
  video_url: string
  author_name: string
  upvotes: number
  created_at: string
  tools?: Tool[]
}

export interface ExampleSubmission {
  title: string
  description: string
  video_url: string
  author_name: string
  tool_ids: string[]
}

export interface ToolSubmission {
  name: string
  category: ToolCategory
  emoji: string
  description: string
  pricing: PricingTier
  pros: string[]
  cons: string[]
  url: string
}

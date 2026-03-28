import { supabase } from './supabase'
import { getSessionId, markUpvoted, hasUpvoted } from './session'
import type { Tool, Idea, IdeaSubmission } from '@/types'

export async function getTools(): Promise<Tool[]> {
  const { data, error } = await supabase
    .from('tools')
    .select('*')
    .order('name')
  if (error) throw error
  return data as Tool[]
}

export async function getIdeas(toolId: string): Promise<Idea[]> {
  const { data, error } = await supabase
    .from('ideas')
    .select('*')
    .eq('tool_id', toolId)
    .order('upvotes', { ascending: false })
  if (error) throw error
  return data as Idea[]
}

export async function getAllIdeas(): Promise<Idea[]> {
  const { data, error } = await supabase
    .from('ideas')
    .select('*')
    .order('upvotes', { ascending: false })
  if (error) throw error
  return data as Idea[]
}

export async function submitIdea(payload: IdeaSubmission): Promise<Idea> {
  const { data, error } = await supabase
    .from('ideas')
    .insert({
      tool_id: payload.tool_id,
      author_name: payload.author_name,
      idea_text: payload.idea_text,
      category_tag: payload.category_tag,
      upvotes: 0,
    })
    .select()
    .single()
  if (error) throw error
  return data as Idea
}

export async function upvoteIdea(ideaId: string): Promise<{ success: boolean; newCount: number }> {
  if (hasUpvoted(ideaId)) {
    return { success: false, newCount: -1 }
  }

  const sessionId = getSessionId()

  const { error: insertError } = await supabase
    .from('upvotes')
    .insert({ idea_id: ideaId, session_id: sessionId })

  if (insertError) {
    return { success: false, newCount: -1 }
  }

  const { data, error: rpcError } = await supabase.rpc('increment_upvote', {
    idea_id_input: ideaId,
  })

  if (rpcError) {
    return { success: false, newCount: -1 }
  }

  markUpvoted(ideaId)
  return { success: true, newCount: data as number }
}

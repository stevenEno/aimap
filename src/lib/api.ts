import { supabase } from './supabase'
import { getSessionId, markUpvoted, hasUpvoted, markExampleUpvoted, hasExampleUpvoted } from './session'
import type { Tool, Idea, IdeaSubmission, Example, ExampleSubmission, ToolSubmission } from '@/types'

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

export async function submitTool(payload: ToolSubmission): Promise<Tool> {
  const { data, error } = await supabase.rpc('submit_tool', {
    tool_name: payload.name,
    tool_category: payload.category,
    tool_emoji: payload.emoji,
    tool_description: payload.description,
    tool_pricing: payload.pricing,
    tool_pros: payload.pros,
    tool_cons: payload.cons,
    tool_url: payload.url,
  })
  if (error) throw error
  // RPC returns the new UUID, fetch the full tool
  const { data: tool, error: fetchError } = await supabase
    .from('tools')
    .select('*')
    .eq('id', data)
    .single()
  if (fetchError) throw fetchError
  return tool as Tool
}

export async function getExamples(): Promise<Example[]> {
  const { data, error } = await supabase
    .from('examples')
    .select('*, example_tools(tool_id, tools(*))')
    .order('upvotes', { ascending: false })
  if (error) throw error
  return (data as Record<string, unknown>[]).map((row) => ({
    id: row.id as string,
    title: row.title as string,
    description: row.description as string,
    video_url: row.video_url as string,
    author_name: row.author_name as string,
    upvotes: row.upvotes as number,
    created_at: row.created_at as string,
    tools: ((row.example_tools as Record<string, unknown>[]) ?? []).map(
      (et) => et.tools as Tool
    ),
  }))
}

export async function submitExample(payload: ExampleSubmission): Promise<Example> {
  const { data: example, error } = await supabase
    .from('examples')
    .insert({
      title: payload.title,
      description: payload.description,
      video_url: payload.video_url,
      author_name: payload.author_name,
      upvotes: 0,
    })
    .select()
    .single()
  if (error) throw error

  if (payload.tool_ids.length > 0) {
    const { error: linkError } = await supabase
      .from('example_tools')
      .insert(
        payload.tool_ids.map((tool_id) => ({
          example_id: (example as Record<string, unknown>).id as string,
          tool_id,
        }))
      )
    if (linkError) throw linkError
  }

  return example as Example
}

export async function upvoteExample(
  exampleId: string
): Promise<{ success: boolean; newCount: number }> {
  if (hasExampleUpvoted(exampleId)) {
    return { success: false, newCount: -1 }
  }

  const sessionId = getSessionId()

  const { error: insertError } = await supabase
    .from('example_upvotes')
    .insert({ example_id: exampleId, session_id: sessionId })

  if (insertError) {
    return { success: false, newCount: -1 }
  }

  const { data, error: rpcError } = await supabase.rpc('increment_example_upvote', {
    example_id_input: exampleId,
  })

  if (rpcError) {
    return { success: false, newCount: -1 }
  }

  markExampleUpvoted(exampleId)
  return { success: true, newCount: data as number }
}

export async function getExampleToolLinks(): Promise<Map<string, number>> {
  const { data, error } = await supabase
    .from('example_tools')
    .select('tool_id')
  if (error) throw error
  const counts = new Map<string, number>()
  for (const row of data as { tool_id: string }[]) {
    counts.set(row.tool_id, (counts.get(row.tool_id) ?? 0) + 1)
  }
  return counts
}

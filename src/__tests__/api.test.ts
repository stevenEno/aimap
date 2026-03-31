import { getTools, getIdeas, getAllIdeas, submitIdea, upvoteIdea, submitTool, getExamples, submitExample, upvoteExample, getExampleToolLinks } from '@/lib/api'
import type { IdeaSubmission, ToolSubmission } from '@/types'

// Mock Supabase client
vi.mock('@/lib/supabase', () => ({
  supabase: {
    from: vi.fn(),
    rpc: vi.fn(),
  },
}))

// Mock session helpers
vi.mock('@/lib/session', () => ({
  getSessionId: vi.fn(() => 'session-abc'),
  markUpvoted: vi.fn(),
  hasUpvoted: vi.fn(() => false),
  getUpvotedIds: vi.fn(() => new Set()),
  markExampleUpvoted: vi.fn(),
  hasExampleUpvoted: vi.fn(() => false),
  getExampleUpvotedIds: vi.fn(() => new Set()),
}))

import { supabase } from '@/lib/supabase'
import { hasUpvoted, markUpvoted, hasExampleUpvoted, markExampleUpvoted } from '@/lib/session'

// Typed mock helpers
const mockSupabase = supabase as unknown as {
  from: ReturnType<typeof vi.fn>
  rpc: ReturnType<typeof vi.fn>
}

function buildChain(overrides: Record<string, unknown> = {}) {
  const chain: Record<string, unknown> = {
    select: vi.fn().mockReturnThis(),
    order: vi.fn().mockReturnThis(),
    eq: vi.fn().mockReturnThis(),
    insert: vi.fn().mockReturnThis(),
    single: vi.fn().mockReturnThis(),
    ...overrides,
  }
  return chain
}

describe('api', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(hasUpvoted).mockReturnValue(false)
  })

  describe('getTools', () => {
    it('returns tools array on success', async () => {
      const tools = [{ id: 't1', name: 'ChatGPT' }]
      const chain = buildChain({ order: vi.fn().mockResolvedValue({ data: tools, error: null }) })
      mockSupabase.from.mockReturnValue(chain)

      const result = await getTools()

      expect(mockSupabase.from).toHaveBeenCalledWith('tools')
      expect(result).toEqual(tools)
    })

    it('throws on error', async () => {
      const chain = buildChain({
        order: vi.fn().mockResolvedValue({ data: null, error: new Error('DB error') }),
      })
      mockSupabase.from.mockReturnValue(chain)

      await expect(getTools()).rejects.toThrow('DB error')
    })
  })

  describe('getIdeas', () => {
    it('returns correct data shape for a given toolId', async () => {
      const ideas = [
        { id: 'i1', tool_id: 'tool-1', author_name: 'Alice', idea_text: 'Cool idea', category_tag: 'Workflow', upvotes: 2, created_at: '2024-01-01' },
      ]
      const chain = buildChain({ order: vi.fn().mockResolvedValue({ data: ideas, error: null }) })
      mockSupabase.from.mockReturnValue(chain)

      const result = await getIdeas('tool-1')

      expect(mockSupabase.from).toHaveBeenCalledWith('ideas')
      expect(chain.eq).toHaveBeenCalledWith('tool_id', 'tool-1')
      expect(result).toEqual(ideas)
      expect(result[0]).toHaveProperty('id', 'i1')
      expect(result[0]).toHaveProperty('author_name', 'Alice')
    })

    it('throws on error', async () => {
      const chain = buildChain({
        order: vi.fn().mockResolvedValue({ data: null, error: new Error('Query failed') }),
      })
      mockSupabase.from.mockReturnValue(chain)

      await expect(getIdeas('tool-1')).rejects.toThrow('Query failed')
    })
  })

  describe('getAllIdeas', () => {
    it('returns all ideas ordered by upvotes', async () => {
      const ideas = [{ id: 'i2' }, { id: 'i1' }]
      const chain = buildChain({ order: vi.fn().mockResolvedValue({ data: ideas, error: null }) })
      mockSupabase.from.mockReturnValue(chain)

      const result = await getAllIdeas()

      expect(mockSupabase.from).toHaveBeenCalledWith('ideas')
      expect(result).toEqual(ideas)
    })
  })

  describe('submitIdea', () => {
    it('calls insert with the correct payload', async () => {
      const newIdea = { id: 'i3', tool_id: 'tool-1', author_name: 'Bob', idea_text: 'Great idea', category_tag: 'Creative', upvotes: 0, created_at: '2024-01-01' }
      const insertMock = vi.fn().mockReturnThis()
      const selectMock = vi.fn().mockReturnThis()
      const singleMock = vi.fn().mockResolvedValue({ data: newIdea, error: null })

      mockSupabase.from.mockReturnValue({
        insert: insertMock,
        select: selectMock,
        single: singleMock,
      })
      insertMock.mockReturnValue({ select: selectMock })
      selectMock.mockReturnValue({ single: singleMock })

      const payload: IdeaSubmission = {
        tool_id: 'tool-1',
        author_name: 'Bob',
        idea_text: 'Great idea',
        category_tag: 'Creative',
      }

      const result = await submitIdea(payload)

      expect(insertMock).toHaveBeenCalledWith({
        tool_id: 'tool-1',
        author_name: 'Bob',
        idea_text: 'Great idea',
        category_tag: 'Creative',
        upvotes: 0,
      })
      expect(result).toEqual(newIdea)
    })

    it('throws on insert error', async () => {
      const insertMock = vi.fn().mockReturnThis()
      const selectMock = vi.fn().mockReturnThis()
      const singleMock = vi.fn().mockResolvedValue({ data: null, error: new Error('Insert failed') })

      mockSupabase.from.mockReturnValue({ insert: insertMock, select: selectMock, single: singleMock })
      insertMock.mockReturnValue({ select: selectMock })
      selectMock.mockReturnValue({ single: singleMock })

      await expect(
        submitIdea({ tool_id: 't1', author_name: 'A', idea_text: 'Idea', category_tag: 'Workflow' })
      ).rejects.toThrow('Insert failed')
    })
  })

  describe('upvoteIdea', () => {
    it('returns success=true and new count on successful upvote', async () => {
      const insertMock = vi.fn().mockResolvedValue({ error: null })
      mockSupabase.from.mockReturnValue({ insert: insertMock })
      mockSupabase.rpc.mockResolvedValue({ data: 8, error: null })

      const result = await upvoteIdea('idea-1')

      expect(result).toEqual({ success: true, newCount: 8 })
      expect(markUpvoted).toHaveBeenCalledWith('idea-1')
    })

    it('returns success=false when idea is already upvoted', async () => {
      vi.mocked(hasUpvoted).mockReturnValue(true)

      const result = await upvoteIdea('idea-1')

      expect(result).toEqual({ success: false, newCount: -1 })
      expect(mockSupabase.from).not.toHaveBeenCalled()
    })

    it('returns success=false when the upvote insert fails', async () => {
      const insertMock = vi.fn().mockResolvedValue({ error: new Error('Unique violation') })
      mockSupabase.from.mockReturnValue({ insert: insertMock })

      const result = await upvoteIdea('idea-1')

      expect(result).toEqual({ success: false, newCount: -1 })
      expect(markUpvoted).not.toHaveBeenCalled()
    })

    it('returns success=false when the rpc call fails', async () => {
      const insertMock = vi.fn().mockResolvedValue({ error: null })
      mockSupabase.from.mockReturnValue({ insert: insertMock })
      mockSupabase.rpc.mockResolvedValue({ data: null, error: new Error('RPC error') })

      const result = await upvoteIdea('idea-1')

      expect(result).toEqual({ success: false, newCount: -1 })
      expect(markUpvoted).not.toHaveBeenCalled()
    })
  })

  describe('submitTool', () => {
    it('calls rpc then fetches the full tool', async () => {
      const tool = { id: 'new-uuid', name: 'TestTool', category: 'Coding', emoji: '💻', description: 'Test', pricing: 'Free', pros: ['Good'], cons: ['Bad'], url: 'https://test.com' }

      mockSupabase.rpc.mockResolvedValue({ data: 'new-uuid', error: null })

      const selectMock = vi.fn().mockReturnThis()
      const eqMock = vi.fn().mockReturnThis()
      const singleMock = vi.fn().mockResolvedValue({ data: tool, error: null })
      mockSupabase.from.mockReturnValue({ select: selectMock, eq: eqMock, single: singleMock })
      selectMock.mockReturnValue({ eq: eqMock })
      eqMock.mockReturnValue({ single: singleMock })

      const payload: ToolSubmission = {
        name: 'TestTool', category: 'Coding', emoji: '💻', description: 'Test',
        pricing: 'Free', pros: ['Good'], cons: ['Bad'], url: 'https://test.com',
      }
      const result = await submitTool(payload)

      expect(mockSupabase.rpc).toHaveBeenCalledWith('submit_tool', expect.objectContaining({ tool_name: 'TestTool' }))
      expect(result).toEqual(tool)
    })

    it('throws when rpc fails', async () => {
      mockSupabase.rpc.mockResolvedValue({ data: null, error: new Error('RPC error') })
      const payload: ToolSubmission = {
        name: 'X', category: 'Coding', emoji: '💻', description: 'Y',
        pricing: 'Free', pros: ['A'], cons: ['B'], url: 'https://x.com',
      }
      await expect(submitTool(payload)).rejects.toThrow('RPC error')
    })
  })

  describe('getExamples', () => {
    it('returns mapped examples with tools', async () => {
      const rawData = [{
        id: 'ex1', title: 'Demo', description: 'Desc', video_url: 'https://youtube.com/watch?v=abc',
        author_name: 'Alice', upvotes: 3, created_at: '2024-01-01',
        example_tools: [{ tool_id: 't1', tools: { id: 't1', name: 'ChatGPT', category: 'Chat & Writing', emoji: '💬', description: 'AI', pricing: 'Freemium', pros: [], cons: [], url: 'https://chat.openai.com' } }],
      }]
      const chain = buildChain({ order: vi.fn().mockResolvedValue({ data: rawData, error: null }) })
      mockSupabase.from.mockReturnValue(chain)

      const result = await getExamples()

      expect(mockSupabase.from).toHaveBeenCalledWith('examples')
      expect(result).toHaveLength(1)
      expect(result[0].title).toBe('Demo')
      expect(result[0].tools).toHaveLength(1)
      expect(result[0].tools![0].name).toBe('ChatGPT')
    })

    it('throws on error', async () => {
      const chain = buildChain({ order: vi.fn().mockResolvedValue({ data: null, error: new Error('Failed') }) })
      mockSupabase.from.mockReturnValue(chain)
      await expect(getExamples()).rejects.toThrow('Failed')
    })
  })

  describe('submitExample', () => {
    it('inserts example and links tools', async () => {
      const example = { id: 'ex2', title: 'New', description: '', video_url: 'https://youtube.com/watch?v=xyz', author_name: 'Bob', upvotes: 0, created_at: '2024-01-01' }

      const insertMock = vi.fn().mockReturnThis()
      const selectMock = vi.fn().mockReturnThis()
      const singleMock = vi.fn().mockResolvedValue({ data: example, error: null })
      const linkInsertMock = vi.fn().mockResolvedValue({ error: null })

      let callCount = 0
      mockSupabase.from.mockImplementation(() => {
        callCount++
        if (callCount === 1) {
          return { insert: insertMock, select: selectMock, single: singleMock }
        }
        return { insert: linkInsertMock }
      })
      insertMock.mockReturnValue({ select: selectMock })
      selectMock.mockReturnValue({ single: singleMock })

      const result = await submitExample({
        title: 'New', description: '', video_url: 'https://youtube.com/watch?v=xyz',
        author_name: 'Bob', tool_ids: ['t1', 't2'],
      })

      expect(result).toEqual(example)
      expect(linkInsertMock).toHaveBeenCalledWith([
        { example_id: 'ex2', tool_id: 't1' },
        { example_id: 'ex2', tool_id: 't2' },
      ])
    })
  })

  describe('upvoteExample', () => {
    it('returns success on upvote', async () => {
      vi.mocked(hasExampleUpvoted).mockReturnValue(false)
      const insertMock = vi.fn().mockResolvedValue({ error: null })
      mockSupabase.from.mockReturnValue({ insert: insertMock })
      mockSupabase.rpc.mockResolvedValue({ data: 5, error: null })

      const result = await upvoteExample('ex1')

      expect(result).toEqual({ success: true, newCount: 5 })
      expect(markExampleUpvoted).toHaveBeenCalledWith('ex1')
    })

    it('returns failure if already upvoted', async () => {
      vi.mocked(hasExampleUpvoted).mockReturnValue(true)
      const result = await upvoteExample('ex1')
      expect(result).toEqual({ success: false, newCount: -1 })
    })
  })

  describe('getExampleToolLinks', () => {
    it('returns tool-to-count map', async () => {
      const data = [{ tool_id: 't1' }, { tool_id: 't1' }, { tool_id: 't2' }]
      const chain = buildChain({ select: vi.fn().mockResolvedValue({ data, error: null }) })
      mockSupabase.from.mockReturnValue(chain)

      const result = await getExampleToolLinks()

      expect(result.get('t1')).toBe(2)
      expect(result.get('t2')).toBe(1)
    })
  })
})

import { getSessionId, getUpvotedIds, markUpvoted, hasUpvoted, getExampleUpvotedIds, markExampleUpvoted, hasExampleUpvoted } from '@/lib/session'

const SESSION_KEY = 'aimap_session_id'
const UPVOTES_KEY = 'aimap_upvotes'

describe('session', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  describe('getSessionId', () => {
    it('creates a new session ID and persists it to localStorage', () => {
      const id = getSessionId()

      expect(id).toBeTruthy()
      expect(typeof id).toBe('string')
      expect(localStorage.getItem(SESSION_KEY)).toBe(id)
    })

    it('returns the same session ID on subsequent calls', () => {
      const first = getSessionId()
      const second = getSessionId()

      expect(first).toBe(second)
    })

    it('returns existing session ID if already stored', () => {
      localStorage.setItem(SESSION_KEY, 'existing-session-id')

      const id = getSessionId()

      expect(id).toBe('existing-session-id')
    })
  })

  describe('hasUpvoted', () => {
    it('returns false for a new idea that has not been upvoted', () => {
      expect(hasUpvoted('idea-new')).toBe(false)
    })

    it('returns false when localStorage has no upvotes key', () => {
      expect(localStorage.getItem(UPVOTES_KEY)).toBeNull()
      expect(hasUpvoted('any-idea')).toBe(false)
    })
  })

  describe('markUpvoted + hasUpvoted', () => {
    it('returns true after marking an idea as upvoted', () => {
      markUpvoted('idea-1')

      expect(hasUpvoted('idea-1')).toBe(true)
    })

    it('does not affect other idea IDs', () => {
      markUpvoted('idea-1')

      expect(hasUpvoted('idea-2')).toBe(false)
    })
  })

  describe('getUpvotedIds', () => {
    it('returns an empty Set when no ideas have been upvoted', () => {
      const ids = getUpvotedIds()

      expect(ids).toBeInstanceOf(Set)
      expect(ids.size).toBe(0)
    })

    it('returns all upvoted idea IDs', () => {
      markUpvoted('idea-a')
      markUpvoted('idea-b')
      markUpvoted('idea-c')

      const ids = getUpvotedIds()

      expect(ids.size).toBe(3)
      expect(ids.has('idea-a')).toBe(true)
      expect(ids.has('idea-b')).toBe(true)
      expect(ids.has('idea-c')).toBe(true)
    })

    it('returns an empty Set when localStorage value is malformed JSON', () => {
      localStorage.setItem(UPVOTES_KEY, 'not-valid-json{{{')

      const ids = getUpvotedIds()

      expect(ids).toBeInstanceOf(Set)
      expect(ids.size).toBe(0)
    })
  })

  describe('prevents double upvote tracking', () => {
    it('does not duplicate an idea ID when marked upvoted twice', () => {
      markUpvoted('idea-1')
      markUpvoted('idea-1')

      const ids = getUpvotedIds()

      expect(ids.size).toBe(1)
      expect(ids.has('idea-1')).toBe(true)
    })

    it('hasUpvoted still returns true after double marking', () => {
      markUpvoted('idea-1')
      markUpvoted('idea-1')

      expect(hasUpvoted('idea-1')).toBe(true)
    })
  })

  describe('example upvote tracking', () => {
    it('hasExampleUpvoted returns false initially', () => {
      expect(hasExampleUpvoted('ex-1')).toBe(false)
    })

    it('markExampleUpvoted + hasExampleUpvoted returns true', () => {
      markExampleUpvoted('ex-1')
      expect(hasExampleUpvoted('ex-1')).toBe(true)
    })

    it('getExampleUpvotedIds returns all upvoted example IDs', () => {
      markExampleUpvoted('ex-1')
      markExampleUpvoted('ex-2')
      const ids = getExampleUpvotedIds()
      expect(ids.size).toBe(2)
      expect(ids.has('ex-1')).toBe(true)
      expect(ids.has('ex-2')).toBe(true)
    })

    it('does not interfere with idea upvotes', () => {
      markUpvoted('idea-1')
      markExampleUpvoted('ex-1')
      expect(hasUpvoted('idea-1')).toBe(true)
      expect(hasExampleUpvoted('ex-1')).toBe(true)
      expect(hasUpvoted('ex-1')).toBe(false)
      expect(hasExampleUpvoted('idea-1')).toBe(false)
    })
  })
})

const SESSION_KEY = 'aimap_session_id'
const UPVOTES_KEY = 'aimap_upvotes'

export function getSessionId(): string {
  let sessionId = localStorage.getItem(SESSION_KEY)
  if (!sessionId) {
    sessionId = crypto.randomUUID()
    localStorage.setItem(SESSION_KEY, sessionId)
  }
  return sessionId
}

export function getUpvotedIds(): Set<string> {
  const raw = localStorage.getItem(UPVOTES_KEY)
  if (!raw) return new Set()
  try {
    return new Set(JSON.parse(raw) as string[])
  } catch {
    return new Set()
  }
}

export function markUpvoted(ideaId: string): void {
  const upvoted = getUpvotedIds()
  upvoted.add(ideaId)
  localStorage.setItem(UPVOTES_KEY, JSON.stringify([...upvoted]))
}

export function hasUpvoted(ideaId: string): boolean {
  return getUpvotedIds().has(ideaId)
}

const EXAMPLE_UPVOTES_KEY = 'aimap_example_upvotes'

export function getExampleUpvotedIds(): Set<string> {
  const raw = localStorage.getItem(EXAMPLE_UPVOTES_KEY)
  if (!raw) return new Set()
  try {
    return new Set(JSON.parse(raw) as string[])
  } catch {
    return new Set()
  }
}

export function markExampleUpvoted(exampleId: string): void {
  const upvoted = getExampleUpvotedIds()
  upvoted.add(exampleId)
  localStorage.setItem(EXAMPLE_UPVOTES_KEY, JSON.stringify([...upvoted]))
}

export function hasExampleUpvoted(exampleId: string): boolean {
  return getExampleUpvotedIds().has(exampleId)
}

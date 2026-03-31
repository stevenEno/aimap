import { test, expect, type Page, type Route } from '@playwright/test'

// ---------------------------------------------------------------------------
// Mock data
// ---------------------------------------------------------------------------

const mockTools = [
  {
    id: 'tool-1',
    name: 'ChatGPT',
    category: 'Chat & Writing',
    emoji: '💬',
    description: 'OpenAI conversational AI',
    pricing: 'Freemium',
    pros: ['Great for writing', 'Plugin ecosystem'],
    cons: ['Can hallucinate', 'Expensive at scale'],
    url: 'https://chat.openai.com',
  },
  {
    id: 'tool-2',
    name: 'Midjourney',
    category: 'Image',
    emoji: '🎨',
    description: 'AI art generation',
    pricing: 'Paid',
    pros: ['Best aesthetic quality'],
    cons: ['No free tier'],
    url: 'https://www.midjourney.com',
  },
  {
    id: 'tool-3',
    name: 'Cursor',
    category: 'Coding',
    emoji: '💻',
    description: 'AI code editor',
    pricing: 'Freemium',
    pros: ['Full codebase awareness'],
    cons: ['Subscription required'],
    url: 'https://cursor.sh',
  },
]

const mockIdeas = [
  {
    id: 'idea-1',
    tool_id: 'tool-1',
    author_name: 'Alice',
    idea_text: 'Draft emails quickly with AI assistance',
    category_tag: 'Workflow',
    upvotes: 5,
    created_at: new Date().toISOString(),
  },
]

// ---------------------------------------------------------------------------
// Route interception helpers
// ---------------------------------------------------------------------------

const mockNewTool = {
  id: 'tool-new-uuid',
  name: 'Claude',
  category: 'Chat & Writing',
  emoji: '🤖',
  description: 'Anthropic AI assistant',
  pricing: 'Freemium',
  pros: ['Very thoughtful'],
  cons: ['Newer ecosystem'],
  url: 'https://claude.ai',
}

interface MockState {
  ideas: typeof mockIdeas
  tools: typeof mockTools
}

async function setupRoutes(page: Page, state: MockState) {
  await page.route('**/rest/v1/**', async (route: Route) => {
    const url = route.request().url()
    const method = route.request().method()

    // ----- rpc/submit_tool -----
    if (url.includes('/rest/v1/rpc/submit_tool')) {
      const newId = mockNewTool.id
      state.tools = [{ ...mockNewTool }, ...state.tools]
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(newId),
      })
      return
    }

    // ----- tools (GET) -----
    if (url.includes('/rest/v1/tools')) {
      // Check if fetching a single tool by ID (used after submit_tool RPC)
      const idMatch = url.match(/id=eq\.([^&]+)/)
      if (idMatch) {
        const tool = state.tools.find((t) => t.id === idMatch[1])
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify(tool ?? state.tools[0]),
        })
        return
      }
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(state.tools),
      })
      return
    }

    // ----- examples -----
    if (url.includes('/rest/v1/examples')) {
      if (method === 'POST') {
        const body = route.request().postData() ?? '{}'
        const payload = JSON.parse(body) as Record<string, unknown>
        const newExample = {
          id: `example-${Date.now()}`,
          title: payload.title as string,
          description: (payload.description as string) ?? '',
          video_url: payload.video_url as string,
          author_name: payload.author_name as string,
          upvotes: 0,
          created_at: new Date().toISOString(),
        }
        await route.fulfill({
          status: 201,
          contentType: 'application/json',
          body: JSON.stringify(newExample),
        })
        return
      }
      // GET
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify([]),
      })
      return
    }

    // ----- example_tools -----
    if (url.includes('/rest/v1/example_tools')) {
      if (method === 'POST') {
        await route.fulfill({
          status: 201,
          contentType: 'application/json',
          body: JSON.stringify([]),
        })
        return
      }
      // GET
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify([]),
      })
      return
    }

    // ----- ideas (POST must be checked before GET to avoid url overlap) -----
    if (url.includes('/rest/v1/ideas')) {
      if (method === 'POST') {
        const body = route.request().postData() ?? '{}'
        const payload = JSON.parse(body) as Record<string, unknown>
        const newIdea = {
          id: `idea-${Date.now()}`,
          tool_id: payload.tool_id as string,
          author_name: payload.author_name as string,
          idea_text: payload.idea_text as string,
          category_tag: payload.category_tag as string,
          upvotes: 0,
          created_at: new Date().toISOString(),
        }
        state.ideas = [newIdea, ...state.ideas]
        await route.fulfill({
          status: 201,
          contentType: 'application/json',
          headers: {
            'content-type': 'application/json',
            'content-profile': 'public',
          },
          body: JSON.stringify(newIdea),
        })
        return
      }

      // GET
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(state.ideas),
      })
      return
    }

    // ----- upvotes -----
    if (url.includes('/rest/v1/upvotes')) {
      await route.fulfill({
        status: 201,
        contentType: 'application/json',
        body: JSON.stringify({}),
      })
      return
    }

    // ----- rpc/increment_upvote -----
    if (url.includes('/rest/v1/rpc/increment_upvote')) {
      const body = route.request().postData() ?? '{}'
      const payload = JSON.parse(body) as Record<string, unknown>
      const ideaIdInput = payload.idea_id_input as string
      const idea = state.ideas.find((i) => i.id === ideaIdInput)
      const newCount = (idea?.upvotes ?? 0) + 1
      if (idea) {
        idea.upvotes = newCount
      }
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(newCount),
      })
      return
    }

    await route.continue()
  })
}

// Helper to get a tool card by name
function getToolCard(page: Page, name: string) {
  return page.locator('[data-testid="tool-card"]').filter({ hasText: name })
}

// ---------------------------------------------------------------------------
// Test 1 — Browse & filter
// ---------------------------------------------------------------------------

test('browse & filter — loads tools, category filter, and search', async ({ page }) => {
  const state: MockState = { ideas: [...mockIdeas], tools: [...mockTools] }
  await setupRoutes(page, state)
  await page.goto('/')

  // All three tools render — use heading role for exact match
  await expect(page.getByRole('heading', { name: 'ChatGPT' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Midjourney' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Cursor' })).toBeVisible()

  // Click "Image" category filter — only Midjourney should remain
  await page.getByTestId('category-btn-Image').click()
  await expect(page.getByRole('heading', { name: 'Midjourney' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'ChatGPT' })).not.toBeVisible()
  await expect(page.getByRole('heading', { name: 'Cursor' })).not.toBeVisible()

  // Clear category filter then type "cursor" in search
  await page.getByTestId('category-btn-all').click()
  await page.getByTestId('search-input').fill('cursor')
  await expect(page.getByRole('heading', { name: 'Cursor' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'ChatGPT' })).not.toBeVisible()
  await expect(page.getByRole('heading', { name: 'Midjourney' })).not.toBeVisible()
})

// ---------------------------------------------------------------------------
// Test 2 — Submit an idea
// ---------------------------------------------------------------------------

test('submit an idea — modal opens, form submits, new idea card appears', async ({ page }) => {
  const state: MockState = { ideas: [...mockIdeas], tools: [...mockTools] }
  await setupRoutes(page, state)
  await page.goto('/')

  const chatGptCard = getToolCard(page, 'ChatGPT')
  await chatGptCard.locator('[data-testid="add-idea-btn"]').click()

  const modal = page.getByTestId('idea-modal')
  await expect(modal).toBeVisible()

  await modal.getByTestId('author-input').fill('Bob')
  await modal.getByTestId('idea-input').fill('Daily standup summaries')
  await modal.getByTestId('category-select').selectOption('Workflow')
  await modal.getByTestId('submit-idea-btn').click()

  // Modal closes
  await expect(modal).not.toBeVisible({ timeout: 10000 })

  // New idea text appears on the ChatGPT card
  await expect(chatGptCard.getByText('Daily standup summaries')).toBeVisible({ timeout: 5000 })
})

// ---------------------------------------------------------------------------
// Test 3 — Character limit enforcement
// ---------------------------------------------------------------------------

test('character limit — counter goes red and submit is disabled over 280 chars', async ({ page }) => {
  const state: MockState = { ideas: [...mockIdeas], tools: [...mockTools] }
  await setupRoutes(page, state)
  await page.goto('/')

  const chatGptCard = getToolCard(page, 'ChatGPT')
  await chatGptCard.locator('[data-testid="add-idea-btn"]').click()

  const modal = page.getByTestId('idea-modal')
  await expect(modal).toBeVisible()

  // Fill name and category so only the text length blocks submission
  await modal.getByTestId('author-input').fill('Test')
  await modal.getByTestId('category-select').selectOption('Workflow')

  // Type 290 characters (10 over the 280-char limit)
  await modal.getByTestId('idea-input').fill('A'.repeat(290))

  const counter = modal.getByTestId('char-counter')
  const counterText = await counter.innerText()
  const remaining = parseInt(counterText.split('/')[0].trim(), 10)
  expect(remaining).toBeLessThan(0)

  await expect(counter).toHaveClass(/text-red-400/)
  await expect(modal.getByTestId('submit-idea-btn')).toBeDisabled()
})

// ---------------------------------------------------------------------------
// Test 4 — Upvote an idea
// ---------------------------------------------------------------------------

test('upvote an idea — count increments, button disabled, persists across reload', async ({ page }) => {
  const state: MockState = { ideas: [...mockIdeas], tools: [...mockTools] }
  await setupRoutes(page, state)
  await page.goto('/')

  const chatGptCard = getToolCard(page, 'ChatGPT')
  const ideaCard = chatGptCard.locator('[data-testid="idea-card"]').filter({ hasText: 'Draft emails quickly' })

  await expect(ideaCard.getByTestId('upvote-count')).toHaveText('5')

  await ideaCard.getByTestId('upvote-btn').click()

  await expect(ideaCard.getByTestId('upvote-count')).toHaveText('6')
  await expect(ideaCard.getByTestId('upvote-btn')).toBeDisabled()

  // Set localStorage and reload
  await page.evaluate(() => {
    localStorage.setItem('aimap_upvotes', JSON.stringify(['idea-1']))
  })

  await setupRoutes(page, state)
  await page.reload()

  const chatGptCardAfter = getToolCard(page, 'ChatGPT')
  const ideaCardAfter = chatGptCardAfter.locator('[data-testid="idea-card"]').filter({ hasText: 'Draft emails quickly' })
  await expect(ideaCardAfter.getByTestId('upvote-btn')).toBeDisabled()
})

// ---------------------------------------------------------------------------
// Test 5 — Empty state and first idea
// ---------------------------------------------------------------------------

test('empty state — Cursor has no ideas, submit one, empty state disappears', async ({ page }) => {
  const state: MockState = { ideas: [...mockIdeas], tools: [...mockTools] }
  await setupRoutes(page, state)
  await page.goto('/')

  const cursorCard = getToolCard(page, 'Cursor')
  await expect(cursorCard.getByTestId('empty-ideas')).toBeVisible()
  await expect(cursorCard.getByTestId('empty-ideas')).toContainText('Be the first to share an idea!')

  await cursorCard.locator('[data-testid="add-idea-btn"]').click()
  const modal = page.getByTestId('idea-modal')
  await expect(modal).toBeVisible()

  await modal.getByTestId('author-input').fill('Dev')
  await modal.getByTestId('idea-input').fill('Rapid prototyping with AI')
  await modal.getByTestId('category-select').selectOption('Workflow')
  await modal.getByTestId('submit-idea-btn').click()

  await expect(modal).not.toBeVisible({ timeout: 10000 })
  await expect(cursorCard.getByTestId('empty-ideas')).not.toBeVisible()
  await expect(cursorCard.getByText('Rapid prototyping with AI')).toBeVisible()
})

// ---------------------------------------------------------------------------
// Test 6 — Mobile layout
// ---------------------------------------------------------------------------

test('mobile layout — single column, modal visible, interactions work', async ({ page }) => {
  const state: MockState = { ideas: [...mockIdeas], tools: [...mockTools] }
  await setupRoutes(page, state)

  await page.setViewportSize({ width: 375, height: 812 })
  await page.goto('/')

  const toolCards = page.locator('[data-testid="tool-card"]')
  await expect(toolCards).toHaveCount(3)

  const boxes = await toolCards.evaluateAll((cards) =>
    cards.map((c) => {
      const rect = c.getBoundingClientRect()
      return { left: rect.left, width: rect.width }
    }),
  )

  for (const box of boxes) {
    expect(box.width).toBeGreaterThan(300)
  }

  const lefts = boxes.map((b) => Math.round(b.left))
  const allSameColumn = lefts.every((l) => Math.abs(l - lefts[0]) < 10)
  expect(allSameColumn).toBe(true)

  // Open modal on mobile
  const chatGptCard = getToolCard(page, 'ChatGPT')
  await chatGptCard.locator('[data-testid="add-idea-btn"]').click()

  const modal = page.getByTestId('idea-modal')
  await expect(modal).toBeVisible()

  await modal.getByTestId('author-input').fill('Mobile User')
  await modal.getByTestId('idea-input').fill('Great on mobile too')
  await modal.getByTestId('category-select').selectOption('Personal')
  await modal.getByTestId('submit-idea-btn').click()

  await expect(modal).not.toBeVisible({ timeout: 10000 })
  await expect(chatGptCard.getByText('Great on mobile too')).toBeVisible()
})

// ---------------------------------------------------------------------------
// Test 7 — Navigation: Tools ↔ Examples
// ---------------------------------------------------------------------------

test('navigation — clicks Examples nav link, sees + Add Example button, returns to Tools', async ({ page }) => {
  const state: MockState = { ideas: [...mockIdeas], tools: [...mockTools] }
  await setupRoutes(page, state)
  await page.goto('/')

  // Click "Examples" nav link
  await page.getByRole('link', { name: 'Examples' }).click()

  await expect(page).toHaveURL(/\/examples/)
  await expect(page.getByTestId('add-example-btn')).toBeVisible()

  // Click "Tools" nav link to go back
  await page.getByRole('link', { name: 'Tools' }).click()

  await expect(page).toHaveURL('/')
  await expect(page.getByRole('heading', { name: 'ChatGPT' })).toBeVisible()
})

// ---------------------------------------------------------------------------
// Test 8 — Add Tool
// ---------------------------------------------------------------------------

test('add tool — fills form, submits, new tool card appears', async ({ page }) => {
  const state: MockState = { ideas: [...mockIdeas], tools: [...mockTools] }
  await setupRoutes(page, state)
  await page.goto('/')

  // Click "+ Add Tool" button
  await page.getByRole('button', { name: '+ Add Tool' }).click()

  const modal = page.getByTestId('add-tool-modal')
  await expect(modal).toBeVisible()

  // Fill required fields
  await modal.getByTestId('tool-name-input').fill('Claude')
  await modal.locator('select').first().selectOption('Chat & Writing')
  await modal.getByPlaceholder('What does this tool do?').fill('Anthropic AI assistant')
  await modal.getByPlaceholder('https://...').fill('https://claude.ai')

  // Fill pro
  await modal.getByPlaceholder('e.g. Great for beginners').first().fill('Very thoughtful')

  // Fill con
  await modal.getByPlaceholder('e.g. Expensive for heavy use').first().fill('Newer ecosystem')

  // Submit
  await modal.getByTestId('tool-submit-btn').click()

  // Modal closes
  await expect(modal).not.toBeVisible({ timeout: 10000 })

  // New tool card appears
  await expect(page.getByRole('heading', { name: 'Claude' })).toBeVisible({ timeout: 5000 })
})

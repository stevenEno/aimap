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

interface MockState {
  ideas: typeof mockIdeas
}

async function setupRoutes(page: Page, state: MockState) {
  await page.route('**/rest/v1/**', async (route: Route) => {
    const url = route.request().url()
    const method = route.request().method()

    // ----- tools -----
    if (url.includes('/rest/v1/tools')) {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(mockTools),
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
  const state: MockState = { ideas: [...mockIdeas] }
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
  const state: MockState = { ideas: [...mockIdeas] }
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
  const state: MockState = { ideas: [...mockIdeas] }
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
  const state: MockState = { ideas: [...mockIdeas] }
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
  const state: MockState = { ideas: [...mockIdeas] }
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
  const state: MockState = { ideas: [...mockIdeas] }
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

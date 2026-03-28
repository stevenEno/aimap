import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { CategoryFilter } from '@/components/CategoryFilter'
import type { ToolCategory } from '@/types'

const categories: ToolCategory[] = ['Chat & Writing', 'Image', 'Coding']

const defaultProps = {
  categories,
  activeCategory: null as ToolCategory | null,
  onSelect: vi.fn(),
}

describe('CategoryFilter', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders the All button and all category buttons', () => {
    render(<CategoryFilter {...defaultProps} />)

    expect(screen.getByTestId('category-filter')).toBeInTheDocument()
    expect(screen.getByTestId('category-btn-all')).toBeInTheDocument()
    expect(screen.getByTestId('category-btn-Chat & Writing')).toBeInTheDocument()
    expect(screen.getByTestId('category-btn-Image')).toBeInTheDocument()
    expect(screen.getByTestId('category-btn-Coding')).toBeInTheDocument()
  })

  it('clicking a category button calls onSelect with that category', async () => {
    const onSelect = vi.fn()
    render(<CategoryFilter {...defaultProps} onSelect={onSelect} />)

    await userEvent.click(screen.getByTestId('category-btn-Image'))

    expect(onSelect).toHaveBeenCalledOnce()
    expect(onSelect).toHaveBeenCalledWith('Image')
  })

  it('clicking the All button calls onSelect(null)', async () => {
    const onSelect = vi.fn()
    render(<CategoryFilter {...defaultProps} onSelect={onSelect} />)

    await userEvent.click(screen.getByTestId('category-btn-all'))

    expect(onSelect).toHaveBeenCalledOnce()
    expect(onSelect).toHaveBeenCalledWith(null)
  })

  it('active category button has distinct active styling vs inactive buttons', () => {
    render(<CategoryFilter {...defaultProps} activeCategory="Coding" />)

    const activeBtn = screen.getByTestId('category-btn-Coding')
    const inactiveBtn = screen.getByTestId('category-btn-Image')
    const allBtn = screen.getByTestId('category-btn-all')

    // Active category button should include CATEGORY_CLASSES styling (border + text color)
    expect(activeBtn.className).toContain('border-accent-coding')
    expect(activeBtn.className).toContain('text-accent-coding')

    // Inactive buttons should have the default text-text-secondary class
    expect(inactiveBtn.className).toContain('text-text-secondary')
    expect(allBtn.className).toContain('text-text-secondary')
  })

  it('All button has active styling when activeCategory is null', () => {
    render(<CategoryFilter {...defaultProps} activeCategory={null} />)

    const allBtn = screen.getByTestId('category-btn-all')

    expect(allBtn.className).toContain('text-accent-chat')
    expect(allBtn.className).toContain('border-accent-chat')
  })
})

import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { SearchBar } from '@/components/SearchBar'

describe('SearchBar', () => {
  it('renders with the initial value', () => {
    render(<SearchBar value="react" onChange={vi.fn()} />)

    expect(screen.getByTestId('search-input')).toHaveValue('react')
  })

  it('renders with an empty initial value', () => {
    render(<SearchBar value="" onChange={vi.fn()} />)

    expect(screen.getByTestId('search-input')).toHaveValue('')
  })

  it('calls onChange with the typed value', async () => {
    const onChange = vi.fn()
    render(<SearchBar value="" onChange={onChange} />)

    await userEvent.type(screen.getByTestId('search-input'), 'gpt')

    expect(onChange).toHaveBeenCalledTimes(3)
    expect(onChange).toHaveBeenNthCalledWith(1, 'g')
    expect(onChange).toHaveBeenNthCalledWith(2, 'p')
    expect(onChange).toHaveBeenNthCalledWith(3, 't')
  })

  it('calls onChange when input is cleared', async () => {
    const onChange = vi.fn()
    render(<SearchBar value="hello" onChange={onChange} />)

    const input = screen.getByTestId('search-input')
    await userEvent.clear(input)

    expect(onChange).toHaveBeenCalledWith('')
  })
})

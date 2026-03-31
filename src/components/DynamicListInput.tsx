interface DynamicListInputProps {
  label: string
  items: string[]
  onChange: (items: string[]) => void
  placeholder?: string
  maxItems?: number
}

export function DynamicListInput({
  label,
  items,
  onChange,
  placeholder,
  maxItems = 5,
}: DynamicListInputProps) {
  function handleChange(index: number, value: string) {
    const updated = items.map((item, i) => (i === index ? value : item))
    onChange(updated)
  }

  function handleRemove(index: number) {
    onChange(items.filter((_, i) => i !== index))
  }

  function handleAdd() {
    if (items.length < maxItems) {
      onChange([...items, ''])
    }
  }

  return (
    <div data-testid="dynamic-list" className="flex flex-col gap-2">
      <label className="text-text-secondary text-sm font-medium">{label}</label>
      {items.map((item, index) => (
        <div key={index} className="flex items-center gap-2">
          <input
            type="text"
            value={item}
            onChange={(e) => handleChange(index, e.target.value)}
            placeholder={placeholder}
            className="flex-1 bg-bg-secondary border border-border rounded-xl px-4 py-2.5 text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent-chat transition-colors text-sm"
          />
          <button
            type="button"
            onClick={() => handleRemove(index)}
            className="text-text-muted hover:text-text-primary transition-colors p-1.5 rounded-lg hover:bg-bg-secondary shrink-0"
            aria-label="Remove item"
          >
            ×
          </button>
        </div>
      ))}
      <button
        type="button"
        data-testid="dynamic-list-add"
        onClick={handleAdd}
        disabled={items.length >= maxItems}
        className="self-start text-sm text-accent-chat hover:opacity-80 transition-opacity disabled:opacity-40 disabled:cursor-not-allowed font-medium"
      >
        + Add
      </button>
    </div>
  )
}

import { Search } from 'lucide-react'
import { useId } from 'react'

interface SearchFieldProps {
  label: string
  value: string
  onChange: (value: string) => void
  placeholder?: string
}

export function SearchField({
  label,
  value,
  onChange,
  placeholder = 'Search documents...',
}: SearchFieldProps) {
  const id = useId()
  return (
    <div className="relative w-full">
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <Search
        size={17}
        className="pointer-events-none absolute top-3 left-3 text-muted"
        aria-hidden="true"
      />
      <input
        id={id}
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="h-10 w-full rounded-md border border-border bg-white pr-3 pl-10 text-sm placeholder:text-placeholder focus:border-primary focus:ring-2 focus:ring-primary/15 focus:outline-none"
      />
    </div>
  )
}

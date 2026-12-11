import { ChevronDown } from 'lucide-react'
import { useId } from 'react'
import type { SelectHTMLAttributes } from 'react'

interface SelectFieldProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label: string
  showLabel?: boolean
}

export function SelectField({ label, showLabel = false, children, ...props }: SelectFieldProps) {
  const id = useId()
  return (
    <div className="relative">
      <label htmlFor={id} className={showLabel ? 'mb-1.5 block text-sm font-semibold' : 'sr-only'}>
        {label}
      </label>
      <select
        {...props}
        id={id}
        className="h-10 w-full cursor-pointer appearance-none rounded-md border border-border bg-white py-2 pr-9 pl-3 text-sm text-ink focus-visible:outline-2 focus-visible:outline-focus"
      >
        {children}
      </select>
      <ChevronDown
        size={16}
        className="pointer-events-none absolute right-3 bottom-3 text-muted"
        aria-hidden="true"
      />
    </div>
  )
}

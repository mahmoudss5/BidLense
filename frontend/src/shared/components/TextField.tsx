import { useId } from 'react'
import type { InputHTMLAttributes, ReactNode } from 'react'

interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string
  compact?: boolean
  leadingContent?: ReactNode
  trailingContent?: ReactNode
}

export function TextField({
  label,
  compact = false,
  leadingContent,
  trailingContent,
  id,
  className = '',
  ...inputProps
}: TextFieldProps) {
  const generatedId = useId()
  const inputId = id ?? generatedId
  const inputSize = compact ? 'h-10 text-sm' : 'h-13 text-base'

  return (
    <div className={`flex flex-col ${compact ? 'gap-1.5' : 'gap-2.5'}`}>
      <label
        className={`leading-[1.4] text-ink ${compact ? 'text-sm font-semibold' : 'text-[0.9375rem] font-[550]'}`}
        htmlFor={inputId}
      >
        {label}
      </label>
      <div className="relative">
        <input
          {...inputProps}
          id={inputId}
          className={`block w-full rounded-control border border-border bg-white text-ink transition-[border-color,box-shadow] duration-150 placeholder:text-placeholder placeholder:opacity-100 focus:border-primary focus:ring-3 focus:ring-primary/12 focus:outline-none disabled:bg-surface disabled:text-muted motion-reduce:transition-none ${inputSize} ${leadingContent ? 'pl-11' : 'pl-4'} ${trailingContent ? 'pr-13' : 'pr-4'} ${className}`.trim()}
        />
        {leadingContent && (
          <span className="pointer-events-none absolute inset-y-0 left-4 flex items-center text-muted">
            {leadingContent}
          </span>
        )}
        {trailingContent}
      </div>
    </div>
  )
}

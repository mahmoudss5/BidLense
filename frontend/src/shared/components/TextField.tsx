import { useId } from 'react'
import type { InputHTMLAttributes, ReactNode } from 'react'

interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string
  trailingContent?: ReactNode
}

export function TextField({
  label,
  trailingContent,
  id,
  className = '',
  ...inputProps
}: TextFieldProps) {
  const generatedId = useId()
  const inputId = id ?? generatedId

  return (
    <div className="flex flex-col gap-2.5">
      <label className="text-[0.9375rem] leading-[1.4] font-[550] text-ink" htmlFor={inputId}>
        {label}
      </label>
      <div className="relative">
        <input
          {...inputProps}
          id={inputId}
          className={`block h-13 w-full rounded-control border border-border bg-white px-4 text-base text-ink transition-[border-color,box-shadow] duration-150 placeholder:text-placeholder placeholder:opacity-100 focus:border-primary focus:ring-3 focus:ring-primary/12 focus:outline-none disabled:bg-surface disabled:text-muted motion-reduce:transition-none ${trailingContent ? 'pr-13' : ''} ${className}`.trim()}
        />
        {trailingContent}
      </div>
    </div>
  )
}

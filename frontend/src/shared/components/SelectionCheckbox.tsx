import { useEffect, useRef } from 'react'

interface SelectionCheckboxProps {
  label: string
  checked: boolean
  onChange: () => void
  indeterminate?: boolean
}

export function SelectionCheckbox({
  label,
  checked,
  onChange,
  indeterminate = false,
}: SelectionCheckboxProps) {
  const ref = useRef<HTMLInputElement>(null)
  useEffect(() => {
    if (ref.current) ref.current.indeterminate = indeterminate
  }, [indeterminate])
  return (
    <input
      ref={ref}
      type="checkbox"
      checked={checked}
      onChange={onChange}
      aria-label={label}
      className="size-4 shrink-0 cursor-pointer rounded border-border accent-primary focus-visible:outline-2 focus-visible:outline-focus"
    />
  )
}

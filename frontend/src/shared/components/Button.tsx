import type { ButtonHTMLAttributes } from 'react'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  isLoading?: boolean
  variant?: 'primary' | 'secondary' | 'danger'
  size?: 'md' | 'sm'
}

const variants = {
  primary: 'border-transparent bg-primary text-white enabled:hover:bg-primary-hover',
  secondary:
    'border-border bg-white text-primary enabled:hover:border-primary enabled:hover:bg-surface',
  danger:
    'border-danger-border bg-danger-soft text-danger enabled:hover:border-danger enabled:hover:bg-danger enabled:hover:text-white',
}

const sizes = {
  md: 'min-h-12 px-5 py-3 text-[0.9375rem] leading-5',
  sm: 'min-h-9 px-4 py-1.5 text-sm leading-5',
}

export function Button({
  children,
  isLoading = false,
  variant = 'primary',
  size = 'md',
  disabled,
  className = '',
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      {...props}
      type={type}
      className={`inline-flex cursor-pointer items-center justify-center gap-2.5 rounded-control border font-semibold transition-colors duration-150 focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-focus disabled:cursor-not-allowed disabled:opacity-65 motion-reduce:transition-none ${sizes[size]} ${variants[variant]} ${className}`.trim()}
      disabled={disabled || isLoading}
      aria-busy={isLoading}
    >
      {isLoading && (
        <span
          className="size-4 animate-spin rounded-full border-2 border-current border-r-transparent motion-reduce:animate-none"
          aria-hidden="true"
        />
      )}
      {children}
    </button>
  )
}

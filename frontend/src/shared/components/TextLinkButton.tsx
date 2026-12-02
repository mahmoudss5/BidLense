import type { ButtonHTMLAttributes } from 'react'

export function TextLinkButton({
  children,
  className = '',
  type = 'button',
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...props}
      type={type}
      className={`cursor-pointer border-0 bg-transparent p-0 font-semibold text-primary underline underline-offset-[0.18em] hover:text-primary-hover focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-focus ${className}`.trim()}
    >
      {children}
    </button>
  )
}

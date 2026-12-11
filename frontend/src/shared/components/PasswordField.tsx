import { useState } from 'react'
import type { ComponentProps } from 'react'
import { TextField } from './TextField'

type PasswordFieldProps = Omit<
  ComponentProps<typeof TextField>,
  'type' | 'label' | 'leadingContent' | 'trailingContent'
> & { label?: string }

export function PasswordField({
  label = 'Password',
  autoComplete = 'current-password',
  ...props
}: PasswordFieldProps) {
  const [isVisible, setIsVisible] = useState(false)

  return (
    <TextField
      {...props}
      label={label}
      type={isVisible ? 'text' : 'password'}
      autoComplete={autoComplete}
      trailingContent={
        <button
          className="absolute inset-y-0 right-0 grid w-13 cursor-pointer place-items-center rounded-control text-primary hover:text-ink focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-focus disabled:cursor-not-allowed"
          type="button"
          onClick={() => setIsVisible((visible) => !visible)}
          aria-label={isVisible ? 'Hide password' : 'Show password'}
          aria-pressed={isVisible}
          disabled={props.disabled}
        >
          <svg
            className="size-5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            aria-hidden="true"
          >
            <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
            <circle cx="12" cy="12" r="3" />
            {isVisible && <path d="m3 3 18 18" />}
          </svg>
        </button>
      }
    />
  )
}

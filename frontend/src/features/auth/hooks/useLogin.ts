import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { ApiError } from '../../../shared/api/ApiError'
import { useAuth } from './useAuth'

export function useLogin() {
  const { signIn, initializationError } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const request = useRef<AbortController | null>(null)

  useEffect(() => () => request.current?.abort(), [])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (request.current) return
    const controller = new AbortController()
    request.current = controller
    setError(null)
    setIsSubmitting(true)

    try {
      await signIn({ email, password }, controller.signal)
      setPassword('')
    } catch (caught) {
      if (!controller.signal.aborted) {
        setError(
          caught instanceof ApiError ? caught.message : 'Unable to sign in. Please try again.',
        )
      }
    } finally {
      if (!controller.signal.aborted) {
        setIsSubmitting(false)
        request.current = null
      }
    }
  }

  return {
    email,
    password,
    setEmail,
    setPassword,
    error: error ?? initializationError,
    isSubmitting,
    handleSubmit,
  }
}

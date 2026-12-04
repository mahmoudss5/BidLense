import { useCallback, useEffect, useRef, useState } from 'react'
import type { AuthContextValue, AuthSession, LoginRequest } from '../interfaces/auth'
import { authService } from '../services/authService'

export function useAuthSession(): AuthContextValue {
  const [session, setSession] = useState<AuthSession | null>(null)
  const [isInitializing, setIsInitializing] = useState(true)
  const [initializationError, setInitializationError] = useState<string | null>(null)
  const revision = useRef(0)

  useEffect(() => {
    const controller = new AbortController()
    const currentRevision = revision.current

    authService
      .restoreSession(controller.signal)
      .then((restored) => {
        if (!controller.signal.aborted && revision.current === currentRevision) {
          setSession(restored)
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setInitializationError('We could not restore your session. Please sign in again.')
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsInitializing(false)
      })

    return () => controller.abort()
  }, [])

  const signIn = useCallback(async (credentials: LoginRequest, signal?: AbortSignal) => {
    const currentRevision = ++revision.current
    const nextSession = await authService.signIn(credentials, signal)
    if (revision.current !== currentRevision || signal?.aborted) return
    setSession(nextSession)
    setInitializationError(null)
  }, [])

  const signOut = useCallback(() => {
    revision.current += 1
    authService.signOut()
    setSession(null)
  }, [])

  useEffect(() => {
    if (!session) return
    const expireSession = () => {
      if (Date.now() < session.expiresAt) return
      signOut()
      setInitializationError('Your session has expired. Please sign in again.')
    }
    const timer = window.setTimeout(expireSession, Math.max(0, session.expiresAt - Date.now()))
    window.addEventListener('focus', expireSession)
    return () => {
      window.clearTimeout(timer)
      window.removeEventListener('focus', expireSession)
    }
  }, [session, signOut])

  return { session, isInitializing, initializationError, signIn, signOut }
}

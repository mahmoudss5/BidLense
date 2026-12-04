import { useQueryClient } from '@tanstack/react-query'
import { useEffect } from 'react'
import type { PropsWithChildren } from 'react'
import { useAuth } from '../features/auth/hooks/useAuth'

export function SessionCacheBoundary({ children }: PropsWithChildren) {
  const { session, isInitializing } = useAuth()
  const client = useQueryClient()
  useEffect(() => {
    if (!session && !isInitializing) client.clear()
  }, [session, isInitializing, client])
  return children
}

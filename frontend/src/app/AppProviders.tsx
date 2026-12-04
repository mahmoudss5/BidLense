import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { useState } from 'react'
import type { PropsWithChildren } from 'react'
import { AuthProvider } from '../features/auth/context/AuthProvider'
import { SessionCacheBoundary } from './SessionCacheBoundary'

export function AppProviders({ children }: PropsWithChildren) {
  const [client] = useState(
    () =>
      new QueryClient({
        defaultOptions: { queries: { retry: false, staleTime: 30_000 } },
      }),
  )
  return (
    <QueryClientProvider client={client}>
      <AuthProvider>
        <SessionCacheBoundary>{children}</SessionCacheBoundary>
      </AuthProvider>
    </QueryClientProvider>
  )
}

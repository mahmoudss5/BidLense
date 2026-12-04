// Development-only visual fixture, opened by test/admin-preview.html.
// The production entry point never imports this file or its demo identity.
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { MemoryRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AdminLayout } from '../features/admin/components/AdminLayout'
import { AuthContext } from '../features/auth/context/AuthContext'
import type { AuthContextValue } from '../features/auth/interfaces/auth'
import { AdminHomePage } from '../features/documents/pages/AdminHomePage'
import { WorkspacePage } from '../features/workspace/pages/WorkspacePage'

const previewIdentity: AuthContextValue = {
  session: {
    user: {
      id: 9999,
      email: 'preview@example.com',
      full_name: 'Demo Administrator',
      role: 'admin',
      is_active: true,
      created_at: '2026-12-04T08:00:00Z',
    },
    expiresAt: Number.MAX_SAFE_INTEGER,
  },
  isInitializing: false,
  initializationError: null,
  signIn: async () => {
    throw new Error('Use the login page to sign in to a real account.')
  },
  signOut: () => window.location.assign('/login'),
}
const client = new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: 30_000 } } })

export function AdminPreview() {
  return (
    <QueryClientProvider client={client}>
      <AuthContext.Provider value={previewIdentity}>
        <MemoryRouter initialEntries={['/admin']}>
          <Routes>
            <Route path="/admin" element={<AdminLayout />}>
              <Route index element={<AdminHomePage />} />
            </Route>
            <Route path="/account" element={<WorkspacePage />} />
            <Route path="*" element={<Navigate to="/admin" replace />} />
          </Routes>
        </MemoryRouter>
      </AuthContext.Provider>
    </QueryClientProvider>
  )
}

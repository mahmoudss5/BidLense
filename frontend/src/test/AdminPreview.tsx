// Development-only visual fixture, opened by test/admin-preview.html.
// The production entry point never imports this file or its demo identity.
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { MemoryRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AdminLayout } from '../features/admin/components/AdminLayout'
import { AuditLogPage } from '../features/audit-log/pages/AuditLogPage'
import { AuthContext } from '../features/auth/context/AuthContext'
import type { AuthContextValue } from '../features/auth/interfaces/auth'
import { AdminHomePage } from '../features/documents/pages/AdminHomePage'
import { userSettingsQueryKey } from '../features/settings/hooks/useAccountSettings'
import type { UserSettings } from '../features/settings/interfaces/settings'
import { AccountSettingsPage } from '../features/settings/pages/AccountSettingsPage'
import { WorkspacePage } from '../features/workspace/pages/WorkspacePage'

const previewIdentity = {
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
} satisfies AuthContextValue
const client = new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: 30_000 } } })
const previewUser = previewIdentity.session.user
const previewSettingsKey = userSettingsQueryKey(previewUser.id)
client.setQueryDefaults(previewSettingsKey, { gcTime: Infinity })
client.setQueryData<UserSettings>(previewSettingsKey, {
  full_name: previewUser.full_name,
  email: previewUser.email,
  role: previewUser.role,
  status: 'Active',
  member_since: previewUser.created_at,
  added_by: null,
})

export function AdminPreview() {
  return (
    <QueryClientProvider client={client}>
      <AuthContext.Provider value={previewIdentity}>
        <MemoryRouter initialEntries={['/admin']}>
          <Routes>
            <Route path="/admin" element={<AdminLayout />}>
              <Route index element={<AdminHomePage />} />
            </Route>
            <Route path="/admin/settings" element={<AdminLayout page="settings" />}>
              <Route index element={<AccountSettingsPage readOnly />} />
            </Route>
            <Route path="/admin/audit-log" element={<AdminLayout page="audit-log" />}>
              <Route index element={<AuditLogPage />} />
            </Route>
            <Route path="/account" element={<WorkspacePage />} />
            <Route path="*" element={<Navigate to="/admin" replace />} />
          </Routes>
        </MemoryRouter>
      </AuthContext.Provider>
    </QueryClientProvider>
  )
}

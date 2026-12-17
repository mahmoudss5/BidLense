import { Navigate } from 'react-router-dom'
import type { RouteObject } from 'react-router-dom'
import { AdminLayout } from '../features/admin/components/AdminLayout'
import { AuditLogPage } from '../features/audit-log/pages/AuditLogPage'
import { LoginPage } from '../features/auth/pages/LoginPage'
import { AdminHomePage } from '../features/documents/pages/AdminHomePage'
import { AccountSettingsPage } from '../features/settings/pages/AccountSettingsPage'
import { UserManagementPage } from '../features/user-management/pages/UserManagementPage'
import { WorkspacePage } from '../features/workspace/pages/WorkspacePage'
import { AdminRoute } from './AdminRoute'
import { GuestRoute } from './GuestRoute'
import { HomePage } from './HomePage'
import { ProtectedRoute } from './ProtectedRoute'

export const appRoutes: RouteObject[] = [
  {
    element: <GuestRoute />,
    children: [{ path: '/login', element: <LoginPage /> }],
  },
  {
    path: '/',
    element: <ProtectedRoute />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'account', element: <WorkspacePage /> },
      {
        path: 'admin',
        element: <AdminRoute />,
        children: [
          {
            element: <AdminLayout />,
            children: [{ index: true, element: <AdminHomePage /> }],
          },
          {
            path: 'settings',
            element: <AdminLayout page="settings" />,
            children: [{ index: true, element: <AccountSettingsPage /> }],
          },
          {
            path: 'audit-log',
            element: <AdminLayout page="audit-log" />,
            children: [{ index: true, element: <AuditLogPage /> }],
          },
          {
            path: 'users',
            element: <AdminLayout page="users" />,
            children: [{ index: true, element: <UserManagementPage /> }],
          },
        ],
      },
    ],
  },
  { path: '*', element: <Navigate to="/" replace /> },
]

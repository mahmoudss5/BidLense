import { Navigate, Route, Routes } from 'react-router-dom'
import { GuestRoute } from './app/GuestRoute'
import { ProtectedRoute } from './app/ProtectedRoute'
import { LoginPage } from './features/auth/pages/LoginPage'
import { WorkspacePage } from './features/workspace/pages/WorkspacePage'
import { HomePage } from './app/HomePage'
import { AdminRoute } from './app/AdminRoute'
import { AdminLayout } from './features/admin/components/AdminLayout'
import { AdminHomePage } from './features/documents/pages/AdminHomePage'

export default function App() {
  return (
    <Routes>
      <Route element={<GuestRoute />}>
        <Route path="/login" element={<LoginPage />} />
      </Route>
      <Route element={<ProtectedRoute />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/account" element={<WorkspacePage />} />
        <Route element={<AdminRoute />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminHomePage />} />
          </Route>
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

import { Navigate, Route, Routes } from 'react-router-dom'
import { GuestRoute } from './app/GuestRoute'
import { ProtectedRoute } from './app/ProtectedRoute'
import { LoginPage } from './features/auth/pages/LoginPage'
import { WorkspacePage } from './features/workspace/pages/WorkspacePage'

export default function App() {
  return (
    <Routes>
      <Route element={<GuestRoute />}>
        <Route path="/login" element={<LoginPage />} />
      </Route>
      <Route element={<ProtectedRoute />}>
        <Route path="/" element={<WorkspacePage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

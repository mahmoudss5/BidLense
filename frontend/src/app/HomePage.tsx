import { Navigate } from 'react-router-dom'
import { useAuth } from '../features/auth/hooks/useAuth'
import { WorkspacePage } from '../features/workspace/pages/WorkspacePage'

export function HomePage() {
  const { session } = useAuth()
  return session?.user.role === 'admin' ? <Navigate to="/admin" replace /> : <WorkspacePage />
}

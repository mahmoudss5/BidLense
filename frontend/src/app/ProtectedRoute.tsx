import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../features/auth/hooks/useAuth'
import { LoadingScreen } from '../shared/components/LoadingScreen'

export function ProtectedRoute() {
  const { session, isInitializing } = useAuth()
  if (isInitializing) return <LoadingScreen />
  return session ? <Outlet /> : <Navigate to="/login" replace />
}

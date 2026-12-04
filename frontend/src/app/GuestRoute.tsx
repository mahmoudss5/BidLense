import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../features/auth/hooks/useAuth'
import { LoadingScreen } from '../shared/components/LoadingScreen'

export function GuestRoute() {
  const { session, isInitializing } = useAuth()
  if (isInitializing) return <LoadingScreen />
  return session ? <Navigate to="/" replace /> : <Outlet />
}

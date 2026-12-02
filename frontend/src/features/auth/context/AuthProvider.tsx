import type { PropsWithChildren } from 'react'
import { useAuthSession } from '../hooks/useAuthSession'
import { AuthContext } from './AuthContext'

export function AuthProvider({ children }: PropsWithChildren) {
  const authentication = useAuthSession()
  return <AuthContext.Provider value={authentication}>{children}</AuthContext.Provider>
}

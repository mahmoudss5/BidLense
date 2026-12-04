import { createContext } from 'react'
import type { AuthContextValue } from '../interfaces/auth'

export const AuthContext = createContext<AuthContextValue | undefined>(undefined)

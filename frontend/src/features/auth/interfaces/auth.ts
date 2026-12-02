export interface LoginRequest {
  email: string
  password: string
}

/** The OAuth2 form accepted by FastAPI's login endpoint. */
export interface LoginApiRequest {
  username: string
  password: string
}

export interface LoginResponse {
  access_token: string
  token_type: 'bearer'
  expires_in: number
}

export interface AuthUser {
  id: number
  email: string
  full_name: string
  role: 'admin' | 'user'
  is_active: boolean
  created_at: string
}

export interface StoredToken {
  accessToken: string
  expiresAt: number
}

export interface AuthSession {
  user: AuthUser
  expiresAt: number
}

export interface AuthContextValue {
  session: AuthSession | null
  isInitializing: boolean
  initializationError: string | null
  signIn: (credentials: LoginRequest, signal?: AbortSignal) => Promise<void>
  signOut: () => void
}

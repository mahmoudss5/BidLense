import { ApiError } from '../../../shared/api/ApiError'
import { apiClient } from '../../../shared/api/apiClient'
import type { AuthSession, AuthUser, LoginRequest, LoginResponse } from '../interfaces/auth'
import { authStorage } from './authStorage'

function getCurrentUser(accessToken: string, signal?: AbortSignal): Promise<AuthUser> {
  return apiClient<AuthUser>('/users/me', { accessToken, signal })
}

export const authService = {
  async signIn(credentials: LoginRequest, signal?: AbortSignal): Promise<AuthSession> {
    const token = await apiClient<LoginResponse>('/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        username: credentials.email.trim().toLowerCase(),
        password: credentials.password,
      }),
      signal,
    })

    if (
      token.token_type !== 'bearer' ||
      !token.access_token ||
      !Number.isFinite(token.expires_in) ||
      token.expires_in <= 0
    ) {
      throw new ApiError('The server returned an invalid sign-in response.', 502)
    }

    const expiresAt = Date.now() + token.expires_in * 1000
    const user = await getCurrentUser(token.access_token, signal)
    signal?.throwIfAborted()
    authStorage.save({ accessToken: token.access_token, expiresAt })
    return { user, expiresAt }
  },

  async restoreSession(signal?: AbortSignal): Promise<AuthSession | null> {
    const token = authStorage.read()
    if (!token) return null

    try {
      const user = await getCurrentUser(token.accessToken, signal)
      return { user, expiresAt: token.expiresAt }
    } catch (error) {
      if (error instanceof ApiError && [401, 403].includes(error.status)) {
        authStorage.clear()
        return null
      }
      throw error
    }
  },

  signOut(): void {
    authStorage.clear()
  },
}

import { apiClient } from '../../../shared/api/apiClient'
import type { AuthUser, LoginApiRequest, LoginResponse } from '../interfaces/auth'

export const authApi = {
  login(credentials: LoginApiRequest, signal?: AbortSignal): Promise<LoginResponse> {
    return apiClient<LoginResponse>('/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        username: credentials.username,
        password: credentials.password,
      }),
      signal,
    })
  },

  getCurrentUser(accessToken: string, signal?: AbortSignal): Promise<AuthUser> {
    return apiClient<AuthUser>('/users/me', { accessToken, signal })
  },
}

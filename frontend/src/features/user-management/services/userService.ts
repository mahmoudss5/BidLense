import { apiClient } from '../../../shared/api/apiClient'
import { ApiError } from '../../../shared/api/ApiError'
import { authStorage } from '../../auth/services/authStorage'
import type {
  ManagedUser,
  UserCreatePayload,
  UserParams,
  UserStats,
  UserUpdatePayload,
} from '../interfaces/userManagement'

function requireToken(message: string): string {
  const token = authStorage.read()
  if (!token) throw new ApiError(message, 401)
  return token.accessToken
}

const jsonHeaders = { 'Content-Type': 'application/json' }

export const userService = {
  async getUsers(params: UserParams, signal?: AbortSignal): Promise<ManagedUser[]> {
    const accessToken = requireToken('Sign in to view users.')

    const searchParams = new URLSearchParams()
    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined && value !== '') {
        searchParams.set(key, String(value))
      }
    }

    return apiClient<ManagedUser[]>(`/admin/users?${searchParams}`, { accessToken, signal })
  },

  async getUserStats(signal?: AbortSignal): Promise<UserStats> {
    const accessToken = requireToken('Sign in to view user statistics.')
    return apiClient<UserStats>('/admin/dashboard', { accessToken, signal })
  },

  async createUser(payload: UserCreatePayload): Promise<ManagedUser> {
    const accessToken = requireToken('Sign in to add users.')
    return apiClient<ManagedUser>('/admin/users', {
      method: 'POST',
      headers: jsonHeaders,
      body: JSON.stringify(payload),
      accessToken,
    })
  },

  async updateUser(userId: number, changes: UserUpdatePayload): Promise<ManagedUser> {
    const accessToken = requireToken('Sign in to update users.')
    return apiClient<ManagedUser>(`/admin/users/${userId}`, {
      method: 'PATCH',
      headers: jsonHeaders,
      body: JSON.stringify(changes),
      accessToken,
    })
  },

  async deleteUser(userId: number): Promise<void> {
    const accessToken = requireToken('Sign in to delete users.')
    return apiClient<void>(`/admin/users/${userId}`, { method: 'DELETE', accessToken })
  },
}

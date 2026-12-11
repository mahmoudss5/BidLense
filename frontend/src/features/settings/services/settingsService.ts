import { ApiError } from '../../../shared/api/ApiError'
import { apiClient } from '../../../shared/api/apiClient'
import type { AuthUser } from '../../auth/interfaces/auth'
import { authStorage } from '../../auth/services/authStorage'
import type {
  AccountSettingsUpdate,
  PasswordChangeRequest,
  UserSettings,
} from '../interfaces/settings'

function updateCurrentUser(
  changes: AccountSettingsUpdate | PasswordChangeRequest,
  signInMessage: string,
): Promise<AuthUser> {
  const token = authStorage.read()
  if (!token) throw new ApiError(signInMessage, 401)

  return apiClient<AuthUser>('/users/me', {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(changes),
    accessToken: token.accessToken,
  })
}

export const settingsService = {
  async updateAccount(changes: AccountSettingsUpdate): Promise<AuthUser> {
    return updateCurrentUser(changes, 'Sign in to update your account settings.')
  },

  async changePassword(changes: PasswordChangeRequest): Promise<AuthUser> {
    return updateCurrentUser(changes, 'Sign in to change your password.')
  },

  async getSettings(signal?: AbortSignal): Promise<UserSettings> {
    const token = authStorage.read()
    if (!token) throw new ApiError('Sign in to view your account settings.', 401)

    return apiClient<UserSettings>('/users/settings', { accessToken: token.accessToken, signal })
  },
}

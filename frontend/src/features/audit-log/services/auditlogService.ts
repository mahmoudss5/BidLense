import { apiClient } from '../../../shared/api/apiClient'
import { ApiError } from '../../../shared/api/ApiError'
import { authStorage } from '../../auth/services/authStorage'
import type { AuditLogEntry, AuditLogParams } from '../interfaces/auditLogInteraces'

export const auditLogService = {
  async getAllAuditLogs(params: AuditLogParams, signal?: AbortSignal): Promise<AuditLogEntry[]> {
    const token = authStorage.read()

    if (!token) {
      throw new ApiError('Sign in to view audit logs.', 401)
    }

    const searchParams = new URLSearchParams()

    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined && value !== '') {
        searchParams.set(key, String(value))
      }
    }

    return apiClient<AuditLogEntry[]>(`/audit/?${searchParams}`, {
      accessToken: token.accessToken,
      signal,
    })
  },

  async getAllAuditLogsByUserId(user_id: number): Promise<AuditLogEntry[]> {
    const token = authStorage.read()
    if (!token) throw new ApiError('Sign in to view  the audit-logs.', 401)

    return apiClient<AuditLogEntry[]>(`/audit/user/${user_id}`, {
      accessToken: token.accessToken,
    })
  },
  async getAllAuditLogsByUserName(username: string): Promise<AuditLogEntry[]> {
    const token = authStorage.read()
    if (!token) throw new ApiError('Sign in to view  the audit-logs.', 401)

    return apiClient<AuditLogEntry[]>(`/audit/username/${username}`, {
      accessToken: token.accessToken,
    })
  },
  async getAllAuditLogsAction(action: string): Promise<AuditLogEntry[]> {
    const token = authStorage.read()
    if (!token) throw new ApiError('Sign in to view  the audit-logs.', 401)

    return apiClient<AuditLogEntry[]>(`/audit/action/${action}`, {
      accessToken: token.accessToken,
    })
  },
  async getAllAuditLogsByResult(result: string): Promise<AuditLogEntry[]> {
    const token = authStorage.read()
    if (!token) throw new ApiError('Sign in to view  the audit-logs.', 401)

    return apiClient<AuditLogEntry[]>(`/audit/result/${result}`, {
      accessToken: token.accessToken,
    })
  },
}

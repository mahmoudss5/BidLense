export type AuditAction =
  'login' | 'logout' | 'add_user' | 'update_user' | 'delete_user' | 'send_welcome_email'

export type AuditResult = 'success' | 'failure'

// Actor details can be unavailable when an account has been deleted.
export interface AuditLogEntry {
  id: number
  user_id: number | null
  action: AuditAction
  result: AuditResult
  timestamp: string
  user_added_by?: string | null
  full_name: string | null
  email: string | null
}

export interface AuditLogFilterValues {
  search: string
  action: AuditAction | ''
  result: AuditResult | ''
  period: 'all' | 'today' | 'last_7_days' | 'last_30_days'
}

export interface AuditLogParams {
  username?: string
  action?: AuditAction
  result?: AuditResult
  date_from?: string
  date_to?: string
  skip: number
  limit: number
}

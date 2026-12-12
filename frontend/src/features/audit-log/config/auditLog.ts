import type { AuditAction, AuditLogFilterValues } from '../interfaces/auditLogInteraces'

export const auditActionLabels: Record<AuditAction, string> = {
  login: 'Signed in',
  logout: 'Signed out',
  add_user: 'Added user',
  update_user: 'Updated profile',
  delete_user: 'Deleted user',
  send_welcome_email: 'Sent welcome email',
}

export const defaultAuditFilters: AuditLogFilterValues = {
  search: '',
  action: '',
  result: '',
  period: 'last_7_days',
}

export const auditPageSizes = [10, 25, 50, 100]

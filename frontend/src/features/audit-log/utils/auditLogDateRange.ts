import type { AuditLogFilterValues, AuditLogParams } from '../interfaces/auditLogInteraces'

export function getAuditDateRange(
  period: AuditLogFilterValues['period'],
  now = new Date(),
): Pick<AuditLogParams, 'date_from' | 'date_to'> {
  if (period === 'all') return { date_from: undefined, date_to: undefined }

  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const end = new Date(start)
  end.setDate(end.getDate() + 1)
  const days = { today: 1, last_7_days: 7, last_30_days: 30 }[period]
  start.setDate(start.getDate() - days + 1)

  return { date_from: start.toISOString(), date_to: end.toISOString() }
}

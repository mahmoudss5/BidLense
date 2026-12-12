import { describe, expect, it } from 'vitest'
import { getAuditDateRange } from './auditLogDateRange'
import { formatAuditTimestamp } from './auditLogFormatters'

function localParts(value: string | undefined) {
  const date = new Date(value!)
  return [date.getFullYear(), date.getMonth(), date.getDate(), date.getHours()]
}

describe('audit date ranges', () => {
  it('uses local midnight boundaries, including days with daylight-saving changes', () => {
    const range = getAuditDateRange('today', new Date(2026, 2, 8, 14, 30))
    expect(localParts(range.date_from)).toEqual([2026, 2, 8, 0])
    expect(localParts(range.date_to)).toEqual([2026, 2, 9, 0])
    expect(range.date_from).toMatch(/Z$/)
    expect(range.date_to).toMatch(/Z$/)
  })

  it('includes today and crosses the year boundary for the last seven days', () => {
    const range = getAuditDateRange('last_7_days', new Date(2026, 0, 3, 14, 30))
    expect(localParts(range.date_from)).toEqual([2025, 11, 28, 0])
    expect(localParts(range.date_to)).toEqual([2026, 0, 4, 0])
  })

  it('counts calendar days correctly across a leap February', () => {
    const range = getAuditDateRange('last_30_days', new Date(2024, 2, 1, 14, 30))
    expect(localParts(range.date_from)).toEqual([2024, 1, 1, 0])
    expect(localParts(range.date_to)).toEqual([2024, 2, 2, 0])
  })

  it('clears both date bounds for all time', () => {
    expect(getAuditDateRange('all')).toEqual({ date_from: undefined, date_to: undefined })
  })

  it('displays offset-free backend timestamps as UTC, like explicit UTC timestamps', () => {
    expect(formatAuditTimestamp('2026-12-12T00:00:00')).toEqual(
      formatAuditTimestamp('2026-12-12T00:00:00Z'),
    )
  })
})

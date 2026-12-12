const dateFormatter = new Intl.DateTimeFormat('en-GB', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
})
const timeFormatter = new Intl.DateTimeFormat('en-GB', {
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hour12: false,
})

export function formatAuditTimestamp(timestamp: string) {
  // The backend stores UTC; timestamps without an offset must not be read as local time.
  const utcTimestamp = /(?:Z|[+-]\d{2}:\d{2})$/i.test(timestamp) ? timestamp : `${timestamp}Z`
  const value = new Date(utcTimestamp)
  return { date: dateFormatter.format(value), time: timeFormatter.format(value) }
}

export function formatAuditId(id: number) {
  return `#${String(id).padStart(4, '0')}`
}

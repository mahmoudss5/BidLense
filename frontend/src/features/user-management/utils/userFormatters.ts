const dateFormatter = new Intl.DateTimeFormat('en-GB', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
})

export function formatMemberSince(timestamp: string) {
  // The backend stores UTC; timestamps without an offset must not be read as local time.
  const utcTimestamp = /(?:Z|[+-]\d{2}:\d{2})$/i.test(timestamp) ? timestamp : `${timestamp}Z`
  return dateFormatter.format(new Date(utcTimestamp))
}

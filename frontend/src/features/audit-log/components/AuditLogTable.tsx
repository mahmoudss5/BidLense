import { ClipboardList, LoaderCircle } from 'lucide-react'
import { useState } from 'react'
import { Button } from '../../../shared/components/Button'
import type { AuditLogEntry } from '../interfaces/auditLogInteraces'
import { AuditLogRow } from './AuditLogRow'

interface AuditLogTableProps {
  entries: AuditLogEntry[]
  initialExpandedId?: number | null
  isLoading?: boolean
  error?: string | null
  onRetry?: () => void
  onResetFilters?: () => void
}

export function AuditLogTable({
  entries,
  initialExpandedId = null,
  isLoading = false,
  error = null,
  onRetry,
  onResetFilters,
}: AuditLogTableProps) {
  const [expandedId, setExpandedId] = useState(initialExpandedId)
  if (isLoading && !entries.length) {
    return (
      <div
        role="status"
        className="flex min-h-64 items-center justify-center gap-2 text-sm text-muted"
      >
        <LoaderCircle
          size={18}
          className="animate-spin motion-reduce:animate-none"
          aria-hidden="true"
        />
        Loading activity…
      </div>
    )
  }
  if (error) {
    return (
      <div
        role="alert"
        className="m-5 rounded-lg border border-danger-border bg-danger-soft p-5 text-sm text-danger"
      >
        <p>{error}</p>
        {onRetry && (
          <Button variant="secondary" size="sm" onClick={onRetry} className="mt-3">
            Try again
          </Button>
        )}
      </div>
    )
  }
  if (!entries.length) {
    return (
      <div className="flex min-h-64 flex-col items-center justify-center px-5 py-10 text-center">
        <ClipboardList size={28} className="mb-3 text-muted" aria-hidden="true" />
        <h3 className="text-base font-semibold">No audit events</h3>
        <p className="mt-1 max-w-sm text-sm leading-6 text-muted">
          No activity matches this view. Events will appear here as activity is recorded.
        </p>
        {onResetFilters && (
          <Button variant="secondary" size="sm" onClick={onResetFilters} className="mt-4">
            Clear filters
          </Button>
        )}
      </div>
    )
  }
  return (
    <div className="relative overflow-x-auto" aria-busy={isLoading}>
      <table className="w-full min-w-[56rem] border-collapse text-left">
        <caption className="sr-only">
          Audit events. Times are shown in your local time zone.
        </caption>
        <thead className="bg-surface/50 text-xs text-muted">
          <tr>
            <th scope="col" className="py-3 pr-5 pl-5 font-semibold">
              Time
            </th>
            <th scope="col" className="py-3 pr-6 font-semibold">
              User
            </th>
            <th scope="col" className="py-3 pr-5 font-semibold">
              Action
            </th>
            <th scope="col" className="py-3 pr-5 font-semibold">
              Result
            </th>
            <th scope="col" className="py-3 pr-3 font-semibold">
              Log ID
            </th>
            <th scope="col" className="pr-4">
              <span className="sr-only">Details</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {entries.map((entry) => (
            <AuditLogRow
              key={entry.id}
              entry={entry}
              isExpanded={entry.id === expandedId}
              onToggle={() => setExpandedId((current) => (current === entry.id ? null : entry.id))}
            />
          ))}
        </tbody>
      </table>
    </div>
  )
}

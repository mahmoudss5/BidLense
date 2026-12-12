import { ChevronDown, ChevronRight, UserRound } from 'lucide-react'
import { useId } from 'react'
import { Avatar } from '../../../shared/components/Avatar'
import { auditActionLabels } from '../config/auditLog'
import type { AuditLogEntry } from '../interfaces/auditLogInteraces'
import { formatAuditId, formatAuditTimestamp } from '../utils/auditLogFormatters'

interface AuditLogRowProps {
  entry: AuditLogEntry
  isExpanded: boolean
  onToggle: () => void
}

export function AuditLogRow({ entry, isExpanded, onToggle }: AuditLogRowProps) {
  const detailsId = useId()
  const timestamp = formatAuditTimestamp(entry.timestamp)
  const name =
    entry.full_name ?? (entry.user_id === null ? 'Unknown user' : `User #${entry.user_id}`)
  const success = entry.result === 'success'
  const Chevron = isExpanded ? ChevronDown : ChevronRight
  return (
    <>
      <tr
        className={`border-t border-border/45 transition-colors ${isExpanded ? 'bg-primary/5' : 'hover:bg-surface'}`}
      >
        <td className="py-3 pr-5 pl-5 whitespace-nowrap">
          <time dateTime={entry.timestamp} className="text-sm font-medium">
            <span className="block">{timestamp.date}</span>
            <span className="mt-0.5 block text-xs font-normal text-muted tabular-nums">
              {timestamp.time}
            </span>
          </time>
        </td>

        <td className="py-3 pr-6">
          <div className="flex items-center gap-3">
            {entry.full_name ? (
              <Avatar name={name} size="sm" />
            ) : (
              <span className="grid size-8 shrink-0 place-items-center rounded-full bg-surface text-muted">
                <UserRound className="text-blue-500" size={16} aria-hidden="true" />
              </span>
            )}
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-ink">{name}</p>
              <p className="mt-0.5 truncate text-xs text-muted">
                {entry.email ?? 'Account details unavailable'}
              </p>
            </div>
          </div>
        </td>

        <td className="py-3 pr-5 text-sm whitespace-nowrap">{auditActionLabels[entry.action]}</td>
        <td className="py-3 pr-5">
          <span
            className={`inline-flex items-center gap-2 rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap ${success ? 'bg-emerald-50 text-emerald-800' : 'bg-danger-soft text-danger'}`}
          >
            <span className="size-1.5 rounded-full bg-current" aria-hidden="true" />
            {success ? 'Success' : 'Failed'}
          </span>
        </td>
        <td className="py-3 pr-3 font-mono text-xs text-muted">{formatAuditId(entry.id)}</td>
        <td className="py-3 pr-4 text-right">
          <button
            type="button"
            onClick={onToggle}
            aria-expanded={isExpanded}
            aria-controls={isExpanded ? detailsId : undefined}
            aria-label={`${isExpanded ? 'Hide' : 'Show'} details for event ${entry.id}`}
            className="inline-grid size-9 cursor-pointer place-items-center rounded-md text-muted hover:bg-primary/8 hover:text-primary focus-visible:outline-2 focus-visible:outline-focus"
          >
            <Chevron size={18} aria-hidden="true" />
          </button>
        </td>
      </tr>
      {isExpanded && (
        <tr>
          <td colSpan={6} className="border-t border-border/30 bg-primary/2 px-5 py-4">
            <div
              id={detailsId}
              role="region"
              aria-label={`Details for event ${entry.id}`}
              className="border-l-2 border-primary pl-5"
            >
              <h3 className="mb-3 text-sm font-semibold">Event details</h3>
              <dl className="grid gap-4 text-sm sm:grid-cols-2 xl:grid-cols-[0.7fr_0.7fr_1fr_0.8fr_1.5fr]">
                <div>
                  <dt className="mb-1 text-xs font-medium text-muted">Event ID</dt>
                  <dd>{entry.id}</dd>
                </div>
                <div>
                  <dt className="mb-1 text-xs font-medium text-muted">User ID</dt>
                  <dd>{entry.user_id ?? 'Unavailable'}</dd>
                </div>
                <div>
                  <dt className="mb-1 text-xs font-medium text-muted">Username</dt>
                  <dd>{entry.full_name ?? 'Unavailable'}</dd>
                </div>
                <div>
                  <dt className="text-md mb-1 text-xs font-medium text-green-500 text-muted">
                    User added by
                  </dt>
                  <dd>{entry.user_added_by ?? 'Unavailable'}</dd>
                </div>
                <div>
                  <dt className="mb-1 text-xs font-medium text-muted">Action</dt>
                  <dd>
                    <code className="rounded bg-primary/5 px-1.5 py-1 text-xs">{entry.action}</code>
                  </dd>
                </div>
                <div>
                  <dt className="mb-1 text-xs font-medium text-muted">Result</dt>
                  <dd>
                    <code className="rounded bg-primary/5 px-1.5 py-1 text-xs">{entry.result}</code>
                  </dd>
                </div>
                <div>
                  <dt className="mb-1 text-xs font-medium text-muted">Recorded at</dt>
                  <dd className="whitespace-nowrap">
                    <time dateTime={entry.timestamp}>
                      {timestamp.date}, {timestamp.time}
                    </time>
                  </dd>
                </div>
              </dl>
            </div>
          </td>
        </tr>
      )}
    </>
  )
}

import { Button } from '../../../shared/components/Button'
import { SelectField } from '../../../shared/components/SelectField'
import { auditPageSizes } from '../config/auditLog'

interface AuditLogPaginationProps {
  count: number
  skip: number
  limit: number
  hasNext?: boolean
  onPageChange?: (skip: number) => void
  onLimitChange?: (limit: number) => void
  isLoading?: boolean
}

export function AuditLogPagination({
  count,
  skip,
  limit,
  hasNext = count === limit,
  onPageChange,
  onLimitChange,
  isLoading = false,
}: AuditLogPaginationProps) {
  return (
    <footer className="flex flex-wrap items-center justify-between gap-4 border-t border-border/60 px-5 py-4 text-sm text-muted">
      <p aria-live="polite">
        {count ? `Showing ${skip + 1}–${skip + count} events` : 'Showing 0 events'}
      </p>
      <div className="flex items-center gap-3">
        <span aria-hidden="true">Rows per page:</span>
        <SelectField
          label="Rows per page"
          value={limit}
          disabled={isLoading || !onLimitChange}
          onChange={(event) => onLimitChange?.(Number(event.target.value))}
        >
          {auditPageSizes.map((size) => (
            <option key={size} value={size}>
              {size}
            </option>
          ))}
        </SelectField>
      </div>
      <nav aria-label="Audit log pagination" className="flex items-center gap-2">
        <Button
          variant="secondary"
          size="sm"
          disabled={isLoading || skip === 0 || !onPageChange}
          onClick={() => onPageChange?.(Math.max(0, skip - limit))}
        >
          Previous
        </Button>
        <Button
          variant="secondary"
          size="sm"
          disabled={isLoading || !hasNext || !onPageChange}
          onClick={() => onPageChange?.(skip + limit)}
        >
          Next
        </Button>
      </nav>
    </footer>
  )
}

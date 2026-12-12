import { ArrowDown, Download, RefreshCw } from 'lucide-react'
import { useState } from 'react'
import { Button } from '../../../shared/components/Button'
import { AuditLogFilters } from '../components/AuditLogFilters'
import { AuditLogPagination } from '../components/AuditLogPagination'
import { AuditLogTable } from '../components/AuditLogTable'
import { defaultAuditFilters } from '../config/auditLog'
import { useAuditLog } from '../hooks/useAuditLog'
import type { AuditLogFilterValues } from '../interfaces/auditLogInteraces'
import { getAuditDateRange } from '../utils/auditLogDateRange'

interface AuditLogPageProps {
  onExport?: () => void
  isExporting?: boolean
}

export function AuditLogPage({ onExport, isExporting = false }: AuditLogPageProps) {
  const audit = useAuditLog()

  const [draftFilters, setDraftFilters] = useState<AuditLogFilterValues>({
    ...defaultAuditFilters,
    period: 'all',
  })

  function applyFilters(filters: AuditLogFilterValues) {
    audit.updateFilters({
      username: filters.search.trim().toLowerCase() || undefined,
      action: filters.action || undefined,
      result: filters.result || undefined,
      ...getAuditDateRange(filters.period),
    })
  }

  function resetFilters() {
    if (audit.isFetching) return
    const restoredFilters: AuditLogFilterValues = { ...defaultAuditFilters, period: 'all' }
    setDraftFilters(restoredFilters)
    applyFilters(restoredFilters)
  }

  return (
    <>
      <header className="mb-7 flex flex-wrap items-start justify-between gap-5">
        <div>
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Audit log</h1>
          <p className="mt-1.5 text-base text-muted">
            Track account activity across your workspace.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button
            variant="secondary"
            size="sm"
            className="min-h-10"
            onClick={() => void audit.refetch()}
            isLoading={audit.isFetching}
          >
            {!audit.isFetching && <RefreshCw size={17} aria-hidden="true" />}
            Refresh
          </Button>

          <Button
            size="sm"
            className="min-h-10"
            onClick={onExport}
            disabled={!onExport}
            isLoading={isExporting}
          >
            {!isExporting && <Download size={17} aria-hidden="true" />}
            Export log
          </Button>
        </div>
      </header>
      <AuditLogFilters
        values={draftFilters}
        onApply={applyFilters}
        onReset={resetFilters}
        disabled={audit.isFetching}
        onChange={(changes) => setDraftFilters((current) => ({ ...current, ...changes }))}
      />

      <section
        aria-labelledby="audit-history-heading"
        className="min-w-0 overflow-hidden rounded-lg border border-border/70 bg-white"
      >
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border/60 px-5 py-4">
          <div className="flex flex-wrap items-center gap-3">
            <h2 id="audit-history-heading" className="text-lg font-semibold tracking-tight">
              Activity history
            </h2>
            <span className="border-l border-border pl-3 text-sm text-muted">
              {audit.logs.length} {audit.logs.length === 1 ? 'event' : 'events'} on this page
            </span>
          </div>
          <span className="inline-flex items-center gap-2 text-sm text-muted">
            Newest first <ArrowDown size={16} aria-hidden="true" />
          </span>
        </header>
        <AuditLogTable
          entries={audit.logs}
          isLoading={audit.isLoading}
          error={audit.error}
          onRetry={() => void audit.refetch()}
          onResetFilters={resetFilters}
        />
        <AuditLogPagination
          count={audit.logs.length}
          skip={audit.params.skip}
          limit={audit.params.limit}
          onPageChange={audit.changePage}
          onLimitChange={audit.changeLimit}
          isLoading={audit.isFetching}
        />
      </section>
      <p className="mt-3 text-xs text-muted">Times are shown in your local time zone.</p>
    </>
  )
}

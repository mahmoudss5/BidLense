import { Download, LoaderCircle, RotateCcw } from 'lucide-react'
import { Button } from '../../../shared/components/Button'
import { useDocumentLibrary } from '../hooks/useDocumentLibrary'
import { DocumentDetailsDialog } from './DocumentDetailsDialog'
import { DocumentEmptyState } from './DocumentEmptyState'
import { DocumentPagination } from './DocumentPagination'
import { DocumentsTable } from './DocumentsTable'
import { DocumentTabs } from './DocumentTabs'
import { DocumentToolbar } from './DocumentToolbar'

export function DocumentLibrary() {
  const library = useDocumentLibrary()
  const { query, actions, documents, selected, filters } = library
  const counts = query.data?.counts ?? { all: 0, needs_review: 0, processing: 0 }
  const isFiltered = Boolean(filters.search || filters.document_type || filters.status)
  return (
    <section aria-labelledby="library-heading" aria-busy={query.isFetching}>
      <div className="mb-2 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-baseline gap-3">
          <h2 id="library-heading" className="text-xl font-semibold tracking-tight">
            Document library
          </h2>
          <span className="text-xs text-muted">{counts.all} documents</span>
        </div>
        <button
          type="button"
          onClick={library.exportDocuments}
          disabled={actions.exportList.isPending || !query.data?.total}
          className="inline-flex cursor-pointer items-center gap-2 rounded-md px-2 py-2 text-sm font-medium text-primary hover:bg-primary/5 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Download size={17} aria-hidden="true" />
          {actions.exportList.isPending
            ? 'Exporting…'
            : selected.length
              ? `Export selected (${selected.length})`
              : 'Export list'}
        </button>
      </div>
      <DocumentTabs
        counts={counts}
        value={filters.status}
        onChange={(value) => library.updateFilter('status', value)}
      />
      <DocumentToolbar filters={filters} onChange={library.updateFilter} />
      {query.isError ? (
        <div
          role="alert"
          className="rounded-lg border border-danger-border bg-danger-soft p-5 text-sm text-danger"
        >
          <p>{query.error.message}</p>
          <Button variant="secondary" onClick={() => void query.refetch()} className="mt-3">
            <RotateCcw size={16} aria-hidden="true" />
            Try again
          </Button>
        </div>
      ) : query.isPending ? (
        <div
          role="status"
          className="flex min-h-56 items-center justify-center gap-2 rounded-lg border border-border/70 bg-white text-sm text-muted"
        >
          <LoaderCircle
            size={19}
            className="animate-spin motion-reduce:animate-none"
            aria-hidden="true"
          />
          Loading documents…
        </div>
      ) : documents.length ? (
        <DocumentsTable
          documents={documents}
          selected={selected}
          onToggle={library.toggleSelection}
          onToggleAll={library.toggleAll}
          onView={library.setSelectedDocument}
        />
      ) : (
        <div className="rounded-lg border border-border/70 bg-white">
          <DocumentEmptyState isFiltered={isFiltered} onReset={library.resetFilters} />
        </div>
      )}
      {!query.isPending && !query.isError && (
        <DocumentPagination
          total={query.data.total}
          page={query.data.page}
          pageSize={filters.page_size}
          onPage={(page) => library.updateFilter('page', String(page))}
        />
      )}
      {actions.error && (
        <p role="alert" className="mt-3 text-sm text-danger">
          {actions.error}
        </p>
      )}
      <p className="mt-4 text-xs leading-relaxed text-muted">
        Sample records are included for this preview. Documents you add stay in this browser.
      </p>
      <DocumentDetailsDialog
        document={library.selectedDocument}
        onClose={() => library.setSelectedDocument(null)}
        onDownload={(document) => actions.download.mutate(document)}
        isDownloading={actions.download.isPending}
      />
    </section>
  )
}

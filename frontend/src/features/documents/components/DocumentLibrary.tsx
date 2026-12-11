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
  const { documents, selected, filters, counts } = library
  return (
    <section aria-labelledby="library-heading" aria-busy={library.isFetching}>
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
          disabled={library.isExporting || !library.total}
          className="inline-flex cursor-pointer items-center gap-2 rounded-md px-2 py-2 text-sm font-medium text-primary hover:bg-primary/5 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Download size={17} aria-hidden="true" />
          {library.isExporting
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
      {library.loadError ? (
        <div
          role="alert"
          className="rounded-lg border border-danger-border bg-danger-soft p-5 text-sm text-danger"
        >
          <p>{library.loadError}</p>
          <Button variant="secondary" onClick={library.retry} className="mt-3">
            <RotateCcw size={16} aria-hidden="true" />
            Try again
          </Button>
        </div>
      ) : library.isLoading ? (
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
          <DocumentEmptyState isFiltered={library.isFiltered} onReset={library.resetFilters} />
        </div>
      )}
      {!library.isLoading && !library.loadError && (
        <DocumentPagination
          total={library.total}
          page={library.page}
          pageSize={filters.page_size}
          onPage={(page) => library.updateFilter('page', String(page))}
        />
      )}
      {library.actionError && (
        <p role="alert" className="mt-3 text-sm text-danger">
          {library.actionError}
        </p>
      )}
      <p className="mt-4 text-xs leading-relaxed text-muted">
        Sample records are included for this preview. Documents you add stay in this browser.
      </p>
      <DocumentDetailsDialog
        document={library.selectedDocument}
        onClose={() => library.setSelectedDocument(null)}
        onDownload={library.downloadDocument}
        isDownloading={library.isDownloading}
      />
    </section>
  )
}

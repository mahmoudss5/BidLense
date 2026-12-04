interface DocumentPaginationProps {
  total: number
  page: number
  pageSize: number
  onPage: (page: number) => void
}

const pageButton =
  'grid min-h-9 min-w-9 cursor-pointer place-items-center rounded-md border border-border bg-white px-3 text-sm font-medium text-ink transition-colors hover:bg-surface focus-visible:outline-2 focus-visible:outline-focus disabled:cursor-not-allowed disabled:text-muted/60'

export function DocumentPagination({ total, page, pageSize, onPage }: DocumentPaginationProps) {
  const pages = Math.max(1, Math.ceil(total / pageSize))
  const start = Math.max(1, Math.min(page - 2, pages - 4))
  const visible = Array.from({ length: Math.min(5, pages) }, (_, index) => start + index)
  return (
    <div className="mt-4 flex flex-wrap items-center justify-between gap-4 text-sm text-muted">
      <p aria-live="polite">
        Showing {total ? (page - 1) * pageSize + 1 : 0}–{Math.min(page * pageSize, total)} of{' '}
        {total} documents
      </p>
      <nav aria-label="Document pagination" className="flex items-center gap-2">
        <button
          type="button"
          className={pageButton}
          disabled={page <= 1}
          onClick={() => onPage(page - 1)}
        >
          Previous
        </button>
        {visible.map((number) =>
          number === page ? (
            <span
              key={number}
              aria-current="page"
              aria-label={`Page ${number}`}
              className="grid size-9 place-items-center rounded-md border border-primary bg-primary text-sm font-medium text-white"
            >
              {number}
            </span>
          ) : (
            <button
              key={number}
              type="button"
              className={pageButton}
              onClick={() => onPage(number)}
              aria-label={`Go to page ${number}`}
            >
              {number}
            </button>
          ),
        )}
        <button
          type="button"
          className={pageButton}
          disabled={page >= pages}
          onClick={() => onPage(page + 1)}
        >
          Next
        </button>
      </nav>
    </div>
  )
}

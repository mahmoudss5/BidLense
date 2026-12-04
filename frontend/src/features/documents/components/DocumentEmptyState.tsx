import { FileSearch } from 'lucide-react'
import { Button } from '../../../shared/components/Button'

export function DocumentEmptyState({
  isFiltered,
  onReset,
}: {
  isFiltered: boolean
  onReset: () => void
}) {
  return (
    <div className="flex min-h-52 flex-col items-center justify-center gap-3 px-6 py-10 text-center">
      <FileSearch size={30} strokeWidth={1.5} className="text-primary/60" aria-hidden="true" />
      <h3 className="text-base font-semibold">
        {isFiltered ? 'No matching documents' : 'Your document library is empty'}
      </h3>
      <p className="max-w-sm text-sm leading-relaxed text-muted">
        {isFiltered
          ? 'Try another search or change the filters to find what you need.'
          : 'Add a tender, priced offer, or purchase order to get started.'}
      </p>
      {isFiltered && (
        <Button variant="secondary" onClick={onReset}>
          Clear filters
        </Button>
      )}
    </div>
  )
}

import { SearchField } from '../../../shared/components/SearchField'
import { SelectField } from '../../../shared/components/SelectField'
import { documentTypes } from '../config/documents'
import type { DocumentFilters } from '../interfaces/document'

interface DocumentToolbarProps {
  filters: DocumentFilters
  onChange: (key: string, value: string) => void
}

export function DocumentToolbar({ filters, onChange }: DocumentToolbarProps) {
  return (
    <div className="flex flex-col justify-between gap-3 py-3 sm:flex-row">
      <div className="w-full sm:max-w-sm">
        <SearchField
          label="Search document library"
          value={filters.search}
          onChange={(value) => onChange('q', value)}
        />
      </div>
      <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,0.8fr)] gap-2 sm:flex sm:shrink-0">
        <SelectField
          label="Filter by document type"
          value={filters.document_type ?? ''}
          onChange={(event) => onChange('type', event.target.value)}
        >
          <option value="">All document types</option>
          {documentTypes.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </SelectField>
        <SelectField
          label="Sort documents"
          value={filters.sort}
          onChange={(event) => onChange('sort', event.target.value)}
        >
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
        </SelectField>
      </div>
    </div>
  )
}

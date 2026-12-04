import { Eye } from 'lucide-react'
import { SelectionCheckbox } from '../../../shared/components/SelectionCheckbox'
import { formatFileSize } from '../../../shared/utils/files'
import { documentTypeLabel } from '../config/documents'
import type { DocumentRecord } from '../interfaces/document'
import { formatDocumentDate } from '../utils/documentDate'
import { DocumentStatusBadge } from './DocumentStatusBadge'
import { FileBadge } from './FileBadge'

interface DocumentRowProps {
  document: DocumentRecord
  isSelected: boolean
  onToggle: () => void
  onView: () => void
}

export function DocumentRow({ document, isSelected, onToggle, onView }: DocumentRowProps) {
  return (
    <tr
      className={`border-t border-border/45 transition-colors hover:bg-surface/60 ${isSelected ? 'bg-primary/4' : 'bg-white'}`}
    >
      <td className="w-10 py-2 pr-1 pl-4">
        <SelectionCheckbox
          label={`Select ${document.filename}`}
          checked={isSelected}
          onChange={onToggle}
        />
      </td>
      <td className="py-2 pr-4">
        <div className="flex min-w-0 items-center gap-3">
          <FileBadge filename={document.filename} />
          <div className="min-w-0">
            <button
              type="button"
              onClick={onView}
              className="block max-w-72 cursor-pointer truncate text-left text-sm leading-5 font-semibold text-ink hover:text-primary"
              title={document.filename}
            >
              {document.filename}
            </button>
            <p className="mt-0.5 text-xs leading-4 text-muted">
              {formatFileSize(document.size_bytes)}
            </p>
          </div>
        </div>
      </td>
      <td className="py-2 pr-4 text-sm text-ink">{documentTypeLabel(document.document_type)}</td>
      <td className="py-2 pr-4 text-sm whitespace-nowrap text-muted">
        {formatDocumentDate(document.uploaded_at)}
      </td>
      <td className="py-2 pr-4">
        <DocumentStatusBadge status={document.status} />
      </td>
      <td className="py-2 pr-4 text-right">
        <button
          type="button"
          onClick={onView}
          aria-label={`View ${document.filename}`}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded px-1 py-2 text-sm font-medium text-primary hover:text-primary-hover focus-visible:outline-2 focus-visible:outline-focus"
        >
          <Eye size={16} aria-hidden="true" />
          View
        </button>
      </td>
    </tr>
  )
}

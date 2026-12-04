import { FileText, X } from 'lucide-react'
import { formatFileSize } from '../../../shared/utils/files'
import { fileIdentity } from '../services/documentValidation'

interface SelectedFilesProps {
  files: File[]
  onRemove: (file: File) => void
  disabled: boolean
}

export function SelectedFiles({ files, onRemove, disabled }: SelectedFilesProps) {
  if (!files.length) return null
  return (
    <ul aria-label="Selected documents" className="mt-3 space-y-2">
      {files.map((file) => (
        <li
          key={fileIdentity(file)}
          className="flex items-center gap-2 rounded-md border border-border/70 bg-white px-3 py-2 text-sm"
        >
          <FileText size={17} className="shrink-0 text-primary" aria-hidden="true" />
          <span className="min-w-0 flex-1 truncate">{file.name}</span>
          <span className="shrink-0 text-xs text-muted">{formatFileSize(file.size)}</span>
          <button
            type="button"
            onClick={() => onRemove(file)}
            disabled={disabled}
            aria-label={`Remove ${file.name}`}
            className="grid size-7 shrink-0 cursor-pointer place-items-center rounded text-muted hover:bg-surface disabled:opacity-50"
          >
            <X size={15} aria-hidden="true" />
          </button>
        </li>
      ))}
    </ul>
  )
}

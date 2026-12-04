import { Download } from 'lucide-react'
import { Button } from '../../../shared/components/Button'
import { Modal } from '../../../shared/components/Modal'
import { formatFileSize } from '../../../shared/utils/files'
import { documentTypeLabel } from '../config/documents'
import type { DocumentRecord } from '../interfaces/document'
import { DocumentStatusBadge } from './DocumentStatusBadge'

interface DocumentDetailsDialogProps {
  document: DocumentRecord | null
  onClose: () => void
  onDownload: (document: DocumentRecord) => void
  isDownloading: boolean
}

export function DocumentDetailsDialog({
  document,
  onClose,
  onDownload,
  isDownloading,
}: DocumentDetailsDialogProps) {
  return (
    <Modal title="Document details" isOpen={document !== null} onClose={onClose}>
      {document && (
        <div className="space-y-5">
          <p className="text-base leading-relaxed font-semibold break-all">{document.filename}</p>
          <DocumentStatusBadge status={document.status} />
          <dl className="space-y-3 text-sm">
            {[
              ['Document type', documentTypeLabel(document.document_type)],
              ['File size', formatFileSize(document.size_bytes)],
              ['Added by', document.uploaded_by_name],
              ['Added on', new Date(document.uploaded_at).toLocaleString('en')],
              ['Location', document.source === 'sample' ? 'Sample record' : 'This browser'],
            ].map(([label, value]) => (
              <div
                key={label}
                className="flex justify-between gap-5 border-b border-border/50 pb-3"
              >
                <dt className="shrink-0 text-muted">{label}</dt>
                <dd className="text-right break-words">{value}</dd>
              </div>
            ))}
          </dl>
          <p className="rounded-lg bg-surface p-3 text-sm leading-relaxed text-muted">
            {document.source === 'sample'
              ? 'This is a sample record for the frontend preview. No original document is attached.'
              : 'This file is saved only in your browser. It has not been sent to the server or processed.'}
          </p>
          <Button
            className="w-full"
            disabled={document.source === 'sample'}
            isLoading={isDownloading}
            onClick={() => onDownload(document)}
          >
            <Download size={17} aria-hidden="true" />
            Download original
          </Button>
        </div>
      )}
    </Modal>
  )
}

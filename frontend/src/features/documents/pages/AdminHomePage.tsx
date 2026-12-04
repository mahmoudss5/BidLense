import { FileText } from 'lucide-react'
import { Button } from '../../../shared/components/Button'
import { useAdminLayout } from '../../admin/hooks/useAdminLayout'
import { DocumentLibrary } from '../components/DocumentLibrary'
import { DocumentUploader } from '../components/DocumentUploader'

export function AdminHomePage() {
  const { openGuidelines } = useAdminLayout()
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-[clamp(1.75rem,2.6vw,2.125rem)] leading-tight font-bold tracking-[-0.06rem] text-ink">
              Tender documents
            </h1>
            <span className="rounded-md border border-primary/15 bg-primary/5 px-2 py-1 text-xs font-medium text-primary">
              Frontend preview
            </span>
          </div>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            Upload your documents and keep every bid moving.
          </p>
        </div>
        <Button variant="secondary" size="sm" onClick={openGuidelines}>
          <FileText size={17} aria-hidden="true" />
          Upload guidelines
        </Button>
      </div>
      <DocumentUploader />
      <DocumentLibrary />
    </div>
  )
}

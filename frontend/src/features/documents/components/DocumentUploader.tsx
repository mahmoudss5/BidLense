import { CircleCheck, LockKeyhole } from 'lucide-react'
import { Button } from '../../../shared/components/Button'
import { useDocumentUpload } from '../hooks/useDocumentUpload'
import { DocumentTypePicker } from './DocumentTypePicker'
import { FileDropzone } from './FileDropzone'
import { SelectedFiles } from './SelectedFiles'

export function DocumentUploader() {
  const upload = useDocumentUpload()
  return (
    <section
      aria-labelledby="upload-heading"
      className="rounded-xl border border-border/65 bg-white p-5 shadow-xs"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-border/60 pb-3">
        <h2 id="upload-heading" className="text-lg font-semibold tracking-tight text-ink">
          Add documents
        </h2>
        <p className="flex items-center gap-2 text-xs text-muted">
          <LockKeyhole size={14} aria-hidden="true" />
          Stays in this browser
        </p>
      </div>
      <div className="grid gap-6 md:grid-cols-[minmax(0,1.55fr)_minmax(15rem,1fr)]">
        <div className="min-w-0">
          <FileDropzone onFiles={upload.addFiles} disabled={upload.isUploading} />
          <SelectedFiles
            files={upload.files}
            onRemove={upload.removeFile}
            disabled={upload.isUploading}
          />
        </div>
        <div className="flex min-w-0 flex-col justify-between gap-6 md:border-l md:border-border/70 md:pl-6">
          <DocumentTypePicker
            value={upload.documentType}
            onChange={upload.setDocumentType}
            disabled={upload.isUploading}
          />
          <Button
            onClick={upload.submit}
            size="sm"
            isLoading={upload.isUploading}
            disabled={!upload.files.length}
            className="w-full"
          >
            {upload.isUploading
              ? 'Adding documents…'
              : upload.files.length > 1
                ? `Upload ${upload.files.length} documents`
                : 'Upload document'}
          </Button>
        </div>
      </div>
      {upload.error && (
        <p
          role="alert"
          className="mt-4 rounded-md border border-danger-border bg-danger-soft p-3 text-sm leading-relaxed text-danger"
        >
          {upload.error}
        </p>
      )}
      {upload.uploadedCount > 0 && (
        <p role="status" className="mt-4 flex items-center gap-2 text-sm text-emerald-700">
          <CircleCheck size={17} aria-hidden="true" />
          {upload.uploadedCount} {upload.uploadedCount === 1 ? 'document added' : 'documents added'}{' '}
          to this browser.
        </p>
      )}
    </section>
  )
}

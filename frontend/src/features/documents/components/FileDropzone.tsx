import { UploadCloud } from 'lucide-react'
import { useRef, useState } from 'react'
import { Button } from '../../../shared/components/Button'

interface FileDropzoneProps {
  onFiles: (files: File[]) => void
  disabled: boolean
}

export function FileDropzone({ onFiles, disabled }: FileDropzoneProps) {
  const input = useRef<HTMLInputElement>(null)
  const [isDragging, setIsDragging] = useState(false)
  return (
    <section
      aria-label="Document file drop zone"
      onDragOver={(event) => {
        event.preventDefault()
        if (!disabled) setIsDragging(true)
      }}
      onDragLeave={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setIsDragging(false)
      }}
      onDrop={(event) => {
        event.preventDefault()
        setIsDragging(false)
        if (!disabled) onFiles(Array.from(event.dataTransfer.files))
      }}
      className={`flex min-h-52 flex-col items-center justify-center rounded-lg border border-dashed px-5 py-5 text-center transition-colors ${isDragging ? 'border-primary bg-primary/10' : 'border-primary/30 bg-surface/75'}`}
    >
      <UploadCloud
        size={36}
        strokeWidth={1.6}
        className="mb-2 text-primary/80"
        aria-hidden="true"
      />
      <p className="text-base font-semibold text-ink">Drop your files here</p>
      <span className="mt-1 mb-2 text-sm text-muted">or</span>
      <Button
        variant="secondary"
        size="sm"
        disabled={disabled}
        onClick={() => input.current?.click()}
        className="min-w-32"
      >
        Choose files
      </Button>
      <input
        ref={input}
        type="file"
        multiple
        accept=".pdf,.doc,.docx"
        className="sr-only"
        aria-label="Choose documents"
        disabled={disabled}
        onChange={(event) => {
          onFiles(Array.from(event.target.files ?? []))
          event.target.value = ''
        }}
      />
      <p className="mt-3 text-xs leading-relaxed text-muted">
        PDF, DOC, DOCX <span aria-hidden="true">·</span> Up to 25 MB per file
      </p>
    </section>
  )
}

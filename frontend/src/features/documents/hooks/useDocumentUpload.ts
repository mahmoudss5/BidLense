import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { useAuth } from '../../auth/hooks/useAuth'
import { MAX_UPLOAD_FILES } from '../config/documents'
import type { DocumentType } from '../interfaces/document'
import { documentService } from '../services/documentService'
import { fileIdentity, validateDocument } from '../services/documentValidation'

export function useDocumentUpload() {
  const { session } = useAuth()
  const client = useQueryClient()
  const [files, setFiles] = useState<File[]>([])
  const [documentType, setDocumentType] = useState<DocumentType>('tender_document')
  const [selectionError, setSelectionError] = useState<string | null>(null)
  const mutation = useMutation({
    mutationFn: documentService.upload,
    onSuccess: (result) => setFiles(result.failures.map((failure) => failure.file)),
    onSettled: () => client.invalidateQueries({ queryKey: ['documents'] }),
  })

  function addFiles(incoming: File[]) {
    if (mutation.isPending) return
    mutation.reset()
    const unique = new Map(files.map((file) => [fileIdentity(file), file]))
    const errors: string[] = []
    for (const file of incoming) {
      const error = validateDocument(file)
      if (error) errors.push(error)
      else unique.set(fileIdentity(file), file)
    }
    if (unique.size > MAX_UPLOAD_FILES) errors.push('Choose up to 5 documents at a time.')
    setFiles([...unique.values()].slice(0, MAX_UPLOAD_FILES))
    setSelectionError(errors.join(' ') || null)
  }

  return {
    files,
    documentType,
    setDocumentType,
    addFiles,
    removeFile: (file: File) => setFiles((current) => current.filter((item) => item !== file)),
    submit: () => {
      if (session && files.length && !mutation.isPending) {
        setSelectionError(null)
        mutation.mutate({ files, documentType, uploader: session.user })
      }
    },
    isUploading: mutation.isPending,
    error:
      selectionError ??
      mutation.error?.message ??
      mutation.data?.failures
        .map((failure) => `${failure.file.name}: ${failure.message}`)
        .join(' ') ??
      null,
    uploadedCount: mutation.data?.uploaded.length ?? 0,
  }
}

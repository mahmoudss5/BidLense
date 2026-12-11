import { documentTypeLabel, MAX_FILE_BYTES, MAX_UPLOAD_FILES } from '../config/documents'
import type {
  DocumentFilters,
  DocumentPageResponse,
  DocumentRecord,
  DocumentUploadRequest,
  UploadBatchResponse,
} from '../interfaces/document'
import { addDocument, getDocumentFile, getDocuments } from './documentStore'

// Document APIs are not available yet; this service uses the existing IndexedDB library.

export const documentService = {
  async list(
    filters: DocumentFilters,
    ownerId: number,
    signal?: AbortSignal,
  ): Promise<DocumentPageResponse> {
    signal?.throwIfAborted()
    const records = await getDocuments(ownerId)
    signal?.throwIfAborted()
    const filtered = filterDocuments(records, filters)
    const page = Math.min(
      Math.max(1, filters.page),
      Math.max(1, Math.ceil(filtered.length / filters.page_size)),
    )
    const start = (page - 1) * filters.page_size
    return {
      items: filtered.slice(start, start + filters.page_size),
      total: filtered.length,
      page,
      page_size: filters.page_size,
      counts: {
        all: records.length,
        needs_review: records.filter((record) => record.status === 'needs_review').length,
        processing: records.filter((record) => record.status === 'processing').length,
      },
    }
  },
  async upload(request: DocumentUploadRequest): Promise<UploadBatchResponse> {
    if (request.files.length > MAX_UPLOAD_FILES)
      throw new Error('Choose up to 5 documents at a time.')
    const result: UploadBatchResponse = { uploaded: [], failures: [] }
    for (const file of request.files) {
      try {
        const error = validateDocument(file)
        if (error) throw new Error(error)
        result.uploaded.push(await addDocument(file, request.documentType, request.uploader))
      } catch (error) {
        result.failures.push({
          file,
          message:
            error instanceof Error ? error.message : 'Could not add this file. Please try again.',
        })
      }
    }
    return result
  },
  download(id: number, ownerId: number) {
    return getDocumentFile(id, ownerId)
  },
  async export(filters: DocumentFilters, ids: number[], ownerId: number): Promise<Blob> {
    const records = filterDocuments(await getDocuments(ownerId), filters)
    return createDocumentCsv(
      ids.length ? records.filter((record) => ids.includes(record.id)) : records,
    )
  },
}

export function validateDocument(file: File): string | null {
  if (!/\.(pdf|doc|docx)$/i.test(file.name))
    return `${file.name}: only PDF, DOC, and DOCX files are supported.`
  if (file.size === 0) return `${file.name}: empty files cannot be uploaded.`
  if (file.size > MAX_FILE_BYTES) return `${file.name}: each file must be 25 MB or smaller.`
  return null
}

function filterDocuments(documents: DocumentRecord[], filters: DocumentFilters): DocumentRecord[] {
  const search = filters.search.trim().toLocaleLowerCase()
  return documents
    .filter(
      (document) =>
        document.filename.toLocaleLowerCase().includes(search) &&
        (!filters.document_type || document.document_type === filters.document_type) &&
        (!filters.status || document.status === filters.status),
    )
    .sort((left, right) => {
      const difference =
        new Date(left.uploaded_at).getTime() - new Date(right.uploaded_at).getTime() ||
        left.id - right.id
      return filters.sort === 'oldest' ? difference : -difference
    })
}

function csvCell(value: string): string {
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value
  return `"${safe.replaceAll('"', '""')}"`
}

function createDocumentCsv(records: DocumentRecord[]): Blob {
  const rows = [
    ['Document name', 'Type', 'Size (bytes)', 'Uploaded', 'Uploaded by', 'Status'],
    ...records.map((document) => [
      document.filename,
      documentTypeLabel(document.document_type),
      String(document.size_bytes),
      document.uploaded_at,
      document.uploaded_by_name,
      document.status,
    ]),
  ]
  return new Blob(['\ufeff' + rows.map((row) => row.map(csvCell).join(',')).join('\r\n')], {
    type: 'text/csv;charset=utf-8',
  })
}

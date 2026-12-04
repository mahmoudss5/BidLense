import { documentsApi } from '../api/documentsApi'
import { MAX_UPLOAD_FILES } from '../config/documents'
import type {
  DocumentFilters,
  DocumentPageResponse,
  DocumentUploadRequest,
  UploadBatchResponse,
} from '../interfaces/document'
import { createDocumentCsv } from './documentCsv'
import { filterDocuments } from './documentFilters'
import { validateDocument } from './documentValidation'

export const documentService = {
  async list(
    filters: DocumentFilters,
    ownerId: number,
    signal?: AbortSignal,
  ): Promise<DocumentPageResponse> {
    signal?.throwIfAborted()
    const records = await documentsApi.list(ownerId)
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
        result.uploaded.push(
          await documentsApi.upload(file, request.documentType, request.uploader),
        )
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
    return documentsApi.download(id, ownerId)
  },
  async export(filters: DocumentFilters, ids: number[], ownerId: number): Promise<Blob> {
    const records = filterDocuments(await documentsApi.list(ownerId), filters)
    return createDocumentCsv(
      ids.length ? records.filter((record) => ids.includes(record.id)) : records,
    )
  },
}

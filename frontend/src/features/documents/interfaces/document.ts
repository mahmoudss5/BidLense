export type DocumentType = 'tender_document' | 'priced_offer' | 'purchase_order'
export type DocumentStatus = 'uploaded' | 'processing' | 'needs_review' | 'ready' | 'failed'

export interface DocumentRecord {
  id: number
  filename: string
  content_type: string
  size_bytes: number
  document_type: DocumentType
  status: DocumentStatus
  uploaded_by_id: number
  uploaded_by_name: string
  uploaded_at: string
  source: 'sample' | 'local'
}

export interface DocumentFilters {
  search: string
  document_type?: DocumentType
  status?: DocumentStatus
  sort: 'newest' | 'oldest'
  page: number
  page_size: number
}

export interface DocumentCounts {
  all: number
  needs_review: number
  processing: number
}

export interface DocumentPageResponse {
  items: DocumentRecord[]
  total: number
  page: number
  page_size: number
  counts: DocumentCounts
}

export interface DocumentUploadRequest {
  files: File[]
  documentType: DocumentType
  uploader: { id: number; full_name: string }
}
export interface UploadFailure {
  file: File
  message: string
}
export interface UploadBatchResponse {
  uploaded: DocumentRecord[]
  failures: UploadFailure[]
}

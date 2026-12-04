import type { DocumentStatus, DocumentType } from '../interfaces/document'

export const MAX_FILE_BYTES = 25 * 1024 * 1024
export const MAX_UPLOAD_FILES = 5
export const DOCUMENT_PAGE_SIZE = 5
export const documentTypes: { value: DocumentType; label: string; description: string }[] = [
  {
    value: 'tender_document',
    label: 'Tender document',
    description: 'Requirements and specifications',
  },
  { value: 'priced_offer', label: 'Priced offer', description: 'Supplier pricing and quotations' },
  {
    value: 'purchase_order',
    label: 'Purchase order',
    description: 'Confirmed orders and quantities',
  },
]
export const documentStatuses: DocumentStatus[] = [
  'uploaded',
  'processing',
  'needs_review',
  'ready',
  'failed',
]

export function documentTypeLabel(type: DocumentType): string {
  return documentTypes.find((option) => option.value === type)?.label ?? type
}

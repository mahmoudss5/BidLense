import type { DocumentRecord } from '../interfaces/document'

function uploadedAt(daysAgo: number, hour: number, minute: number): string {
  const date = new Date()
  date.setDate(date.getDate() - daysAgo)
  date.setHours(hour, minute, 0, 0)
  return date.toISOString()
}

export function createSampleDocuments(): DocumentRecord[] {
  const common = {
    uploaded_by_id: 0,
    uploaded_by_name: 'Demo administrator',
    source: 'sample' as const,
  }
  return [
    {
      ...common,
      id: 1,
      filename: 'Station supply tender.pdf',
      content_type: 'application/pdf',
      size_bytes: 2516582,
      document_type: 'tender_document',
      status: 'processing',
      uploaded_at: uploadedAt(0, 10, 24),
    },
    {
      ...common,
      id: 2,
      filename: 'Technical specifications.pdf',
      content_type: 'application/pdf',
      size_bytes: 1887436,
      document_type: 'tender_document',
      status: 'needs_review',
      uploaded_at: uploadedAt(0, 9, 45),
    },
    {
      ...common,
      id: 3,
      filename: 'Offer option A.docx',
      content_type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      size_bytes: 860160,
      document_type: 'priced_offer',
      status: 'ready',
      uploaded_at: uploadedAt(1, 14, 17),
    },
    {
      ...common,
      id: 4,
      filename: 'Purchase order 0048.pdf',
      content_type: 'application/pdf',
      size_bytes: 532480,
      document_type: 'purchase_order',
      status: 'ready',
      uploaded_at: uploadedAt(1, 11, 3),
    },
    {
      ...common,
      id: 5,
      filename: 'Tender requirements v2.pdf',
      content_type: 'application/pdf',
      size_bytes: 3250585,
      document_type: 'tender_document',
      status: 'failed',
      uploaded_at: uploadedAt(2, 16, 26),
    },
    {
      ...common,
      id: 6,
      filename: 'Supplier commercial offer.pdf',
      content_type: 'application/pdf',
      size_bytes: 1258291,
      document_type: 'priced_offer',
      status: 'needs_review',
      uploaded_at: uploadedAt(2, 12, 40),
    },
    {
      ...common,
      id: 7,
      filename: 'Instrumentation schedule.pdf',
      content_type: 'application/pdf',
      size_bytes: 2831155,
      document_type: 'tender_document',
      status: 'ready',
      uploaded_at: uploadedAt(3, 10, 12),
    },
    {
      ...common,
      id: 8,
      filename: 'Site delivery schedule.docx',
      content_type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      size_bytes: 319488,
      document_type: 'purchase_order',
      status: 'ready',
      uploaded_at: uploadedAt(4, 9, 30),
    },
  ]
}

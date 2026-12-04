import { documentTypeLabel } from '../config/documents'
import type { DocumentRecord } from '../interfaces/document'

function csvCell(value: string): string {
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value
  return `"${safe.replaceAll('"', '""')}"`
}

export function createDocumentCsv(records: DocumentRecord[]): Blob {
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

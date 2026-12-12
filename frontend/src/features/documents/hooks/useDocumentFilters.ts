import { useSearchParams } from 'react-router-dom'
import { DOCUMENT_PAGE_SIZE, documentStatuses, documentTypes } from '../config/documents'
import type { DocumentFilters, DocumentStatus, DocumentType } from '../interfaces/document'

export function useDocumentFilters() {
  const [params, setParams] = useSearchParams()
  const type = params.get('type') as DocumentType | null
  const status = params.get('status') as DocumentStatus | null
  const page = Number(params.get('page') ?? 1)

  const filters: DocumentFilters = {
    search: params.get('q') ?? '',
    document_type: documentTypes.some((option) => option.value === type) ? type! : undefined,
    status: status && documentStatuses.includes(status) ? status : undefined,
    sort: params.get('sort') === 'oldest' ? 'oldest' : 'newest',
    page: Number.isInteger(page) && page > 0 ? page : 1,
    page_size: DOCUMENT_PAGE_SIZE,
  }

  function updateFilter(key: string, value: string) {
    setParams(
      (previous) => {
        const next = new URLSearchParams(previous)
        if (value) next.set(key, value)
        else next.delete(key)
        if (key !== 'page') next.delete('page')
        return next
      },
      { replace: true },
    )
  }
  return { filters, updateFilter, resetFilters: () => setParams({}, { replace: true }) }
}

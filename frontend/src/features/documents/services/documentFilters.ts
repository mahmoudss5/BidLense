import type { DocumentFilters, DocumentRecord } from '../interfaces/document'

export function filterDocuments(
  documents: DocumentRecord[],
  filters: DocumentFilters,
): DocumentRecord[] {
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

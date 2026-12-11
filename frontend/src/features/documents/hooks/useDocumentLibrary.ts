import { useMutation, useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { useDebouncedValue } from '../../../shared/hooks/useDebouncedValue'
import { saveBlob } from '../../../shared/utils/files'
import { useAuth } from '../../auth/hooks/useAuth'
import type { DocumentFilters, DocumentRecord } from '../interfaces/document'
import { documentService } from '../services/documentService'
import { useDocumentFilters } from './useDocumentFilters'

export function useDocumentLibrary() {
  const { session } = useAuth()
  const userId = session?.user.id
  const { filters, updateFilter, resetFilters } = useDocumentFilters()
  const search = useDebouncedValue(filters.search)
  const queryFilters = { ...filters, search }
  const query = useQuery({
    queryKey: ['documents', userId, queryFilters],
    queryFn: ({ signal }) => documentService.list(queryFilters, userId!, signal),
    enabled: session?.user.role === 'admin' && filters.search === search,
  })
  const download = useMutation({
    mutationFn: async (document: DocumentRecord) => {
      saveBlob(await documentService.download(document.id, userId!), document.filename)
    },
  })
  const exportList = useMutation({
    mutationFn: async ({ filters, ids }: { filters: DocumentFilters; ids: number[] }) => {
      saveBlob(await documentService.export(filters, ids, userId!), 'bidlens-documents.csv')
    },
  })
  const key = JSON.stringify(filters)
  const [selection, setSelection] = useState<{ key: string; ids: number[] }>({ key, ids: [] })
  const [selectedDocument, setSelectedDocument] = useState<DocumentRecord | null>(null)
  const documents = query.data?.items ?? []
  const selected =
    selection.key === key
      ? selection.ids.filter((id) => documents.some((document) => document.id === id))
      : []
  function toggleSelection(id: number) {
    setSelection({
      key,
      ids: selected.includes(id) ? selected.filter((value) => value !== id) : [...selected, id],
    })
  }
  return {
    filters,
    updateFilter,
    resetFilters,
    documents,
    counts: query.data?.counts ?? { all: 0, needs_review: 0, processing: 0 },
    total: query.data?.total ?? 0,
    page: query.data?.page ?? filters.page,
    isFiltered: Boolean(filters.search || filters.document_type || filters.status),
    isLoading: query.isPending,
    isFetching: query.isFetching,
    loadError: query.error?.message ?? null,
    retry: () => void query.refetch(),
    isDownloading: download.isPending,
    isExporting: exportList.isPending,
    actionError: download.error?.message ?? exportList.error?.message ?? null,
    downloadDocument: (document: DocumentRecord) => download.mutate(document),
    selected,
    selectedDocument,
    setSelectedDocument,
    toggleSelection,
    toggleAll: () =>
      setSelection({
        key,
        ids: selected.length === documents.length ? [] : documents.map((document) => document.id),
      }),
    exportDocuments: () => exportList.mutate({ filters, ids: selected }),
  }
}

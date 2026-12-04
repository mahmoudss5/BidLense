import { useState } from 'react'
import type { DocumentRecord } from '../interfaces/document'
import { useDocumentActions } from './useDocumentActions'
import { useDocumentFilters } from './useDocumentFilters'
import { useDocuments } from './useDocuments'

export function useDocumentLibrary() {
  const { filters, updateFilter, resetFilters } = useDocumentFilters()
  const query = useDocuments(filters)
  const actions = useDocumentActions()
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
    query,
    actions,
    documents,
    selected,
    selectedDocument,
    setSelectedDocument,
    toggleSelection,
    toggleAll: () =>
      setSelection({
        key,
        ids: selected.length === documents.length ? [] : documents.map((document) => document.id),
      }),
    exportDocuments: () => actions.exportList.mutate({ filters, ids: selected }),
  }
}

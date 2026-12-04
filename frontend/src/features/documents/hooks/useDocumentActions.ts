import { useMutation } from '@tanstack/react-query'
import { saveBlob } from '../../../shared/utils/files'
import { useAuth } from '../../auth/hooks/useAuth'
import type { DocumentFilters, DocumentRecord } from '../interfaces/document'
import { documentService } from '../services/documentService'

export function useDocumentActions() {
  const { session } = useAuth()
  const download = useMutation({
    mutationFn: async (document: DocumentRecord) => {
      saveBlob(await documentService.download(document.id, session!.user.id), document.filename)
    },
  })
  const exportList = useMutation({
    mutationFn: async ({ filters, ids }: { filters: DocumentFilters; ids: number[] }) => {
      saveBlob(
        await documentService.export(filters, ids, session!.user.id),
        'bidlens-documents.csv',
      )
    },
  })
  return {
    download,
    exportList,
    error: download.error?.message ?? exportList.error?.message ?? null,
  }
}

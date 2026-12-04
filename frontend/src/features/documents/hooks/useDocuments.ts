import { useQuery } from '@tanstack/react-query'
import { useDebouncedValue } from '../../../shared/hooks/useDebouncedValue'
import { useAuth } from '../../auth/hooks/useAuth'
import type { DocumentFilters } from '../interfaces/document'
import { documentService } from '../services/documentService'

export function useDocuments(filters: DocumentFilters) {
  const { session } = useAuth()
  const search = useDebouncedValue(filters.search)
  const queryFilters = { ...filters, search }
  return useQuery({
    queryKey: ['documents', session?.user.id, queryFilters],
    queryFn: ({ signal }) => documentService.list(queryFilters, session!.user.id, signal),
    enabled: session?.user.role === 'admin' && filters.search === search,
  })
}

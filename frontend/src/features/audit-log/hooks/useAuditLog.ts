import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useAuth } from '../../auth/hooks/useAuth'
import { auditLogService } from '../services/auditlogService'
import type { AuditLogParams } from '../interfaces/auditLogInteraces'

export function useAuditLog() {
  const { session } = useAuth()

  const [params, setParams] = useState<AuditLogParams>({
    skip: 0,
    limit: 10,
  })

  const query = useQuery({
    queryKey: ['audit-logs', params],

    queryFn: ({ signal }) => auditLogService.getAllAuditLogs(params, signal),

    enabled: session?.user.role === 'admin',
    staleTime: 30_000,
    gcTime: 5 * 60 * 1000,
  })

  function updateFilters(changes: Partial<Omit<AuditLogParams, 'skip' | 'limit'>>) {
    setParams((current) => ({
      ...current,
      ...changes,
      skip: 0,
    }))
  }

  function changePage(skip: number) {
    setParams((current) => ({ ...current, skip }))
  }

  function changeLimit(limit: number) {
    setParams((current) => ({ ...current, limit, skip: 0 }))
  }

  return {
    logs: query.data ?? [],
    isLoading: query.isPending,
    isFetching: query.isFetching,
    error: query.error?.message ?? null,
    refetch: query.refetch,
    params,
    updateFilters,
    changePage,
    changeLimit,
  }
}

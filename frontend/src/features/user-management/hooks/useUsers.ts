import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { useAuth } from '../../auth/hooks/useAuth'
import type { UserParams } from '../interfaces/userManagement'
import { userService } from '../services/userService'

export function useUsers() {
  const { session } = useAuth()

  const [params, setParams] = useState<UserParams>({
    skip: 0,
    limit: 10,
  })

  const query = useQuery({
    queryKey: ['users', params],

    queryFn: ({ signal }) => userService.getUsers(params, signal),

    enabled: session?.user.role === 'admin',
    staleTime: 30_000,
    gcTime: 5 * 60 * 1000,
  })

  function updateFilters(changes: Partial<Omit<UserParams, 'skip' | 'limit'>>) {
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
    users: query.data ?? [],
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

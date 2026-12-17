import { useQuery } from '@tanstack/react-query'
import { useAuth } from '../../auth/hooks/useAuth'
import { userService } from '../services/userService'

export function useUserStats() {
  const { session } = useAuth()

  const query = useQuery({
    queryKey: ['user-stats'],

    queryFn: ({ signal }) => userService.getUserStats(signal),

    enabled: session?.user.role === 'admin',
    staleTime: 30_000,
    gcTime: 5 * 60 * 1000,
  })

  return {
    stats: query.data ?? null,
    isLoading: query.isPending,
    isFetching: query.isFetching,
    error: query.error?.message ?? null,
    refetch: query.refetch,
  }
}

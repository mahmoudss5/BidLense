import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { UserCreatePayload, UserUpdatePayload } from '../interfaces/userManagement'
import { userService } from '../services/userService'

export function useUserMutations() {
  const queryClient = useQueryClient()

  // Every change affects the table, the counters, and the audit trail.
  function refreshData() {
    return Promise.all([
      queryClient.invalidateQueries({ queryKey: ['users'] }),
      queryClient.invalidateQueries({ queryKey: ['user-stats'] }),
      queryClient.invalidateQueries({ queryKey: ['audit-logs'] }),
    ])
  }

  const create = useMutation({
    mutationFn: (payload: UserCreatePayload) => userService.createUser(payload),
    onSuccess: refreshData,
  })

  const update = useMutation({
    mutationFn: ({ id, changes }: { id: number; changes: UserUpdatePayload }) =>
      userService.updateUser(id, changes),
    onSuccess: refreshData,
  })

  // Kept separate from `update` so a failed toggle never shows up inside the edit dialog.
  const toggleStatus = useMutation({
    mutationFn: ({ id, is_active }: { id: number; is_active: boolean }) =>
      userService.updateUser(id, { is_active }),
    onSuccess: refreshData,
  })

  const remove = useMutation({
    mutationFn: (id: number) => userService.deleteUser(id),
    onSuccess: refreshData,
  })

  return { create, update, toggleStatus, remove }
}

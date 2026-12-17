import { LoaderCircle, UserPlus, Users } from 'lucide-react'
import { Button } from '../../../shared/components/Button'
import type { ManagedUser } from '../interfaces/userManagement'
import { UserRow } from './UserRow'

interface UsersTableProps {
  users: ManagedUser[]
  currentUserId?: number
  isLoading?: boolean
  error?: string | null
  onRetry?: () => void
  onResetFilters?: () => void
  onAddUser?: () => void
  onEdit?: (user: ManagedUser) => void
  onToggleStatus?: (user: ManagedUser) => void
  onDelete?: (user: ManagedUser) => void
}

export function UsersTable({
  users,
  currentUserId,
  isLoading = false,
  error = null,
  onRetry,
  onResetFilters,
  onAddUser,
  onEdit,
  onToggleStatus,
  onDelete,
}: UsersTableProps) {
  if (isLoading && !users.length) {
    return (
      <div
        role="status"
        className="flex min-h-64 items-center justify-center gap-2 text-sm text-muted"
      >
        <LoaderCircle
          size={18}
          className="animate-spin motion-reduce:animate-none"
          aria-hidden="true"
        />
        Loading users…
      </div>
    )
  }
  if (error) {
    return (
      <div
        role="alert"
        className="m-5 rounded-lg border border-danger-border bg-danger-soft p-5 text-sm text-danger"
      >
        <p>{error}</p>
        {onRetry && (
          <Button variant="secondary" size="sm" onClick={onRetry} className="mt-3">
            Try again
          </Button>
        )}
      </div>
    )
  }
  if (!users.length) {
    return (
      <div className="flex min-h-64 flex-col items-center justify-center px-5 py-10 text-center">
        <Users size={28} className="mb-3 text-muted" aria-hidden="true" />
        <h3 className="text-base font-semibold">No users found</h3>
        <p className="mt-1 max-w-sm text-sm leading-6 text-muted">
          No users match this view. Try clearing the filters or add a new user.
        </p>
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          {onResetFilters && (
            <Button variant="secondary" size="sm" onClick={onResetFilters}>
              Clear filters
            </Button>
          )}
          {onAddUser && (
            <Button size="sm" onClick={onAddUser}>
              <UserPlus size={16} aria-hidden="true" />
              Add user
            </Button>
          )}
        </div>
      </div>
    )
  }
  return (
    <div className="relative overflow-x-auto" aria-busy={isLoading}>
      <table className="w-full min-w-[56rem] border-collapse text-left">
        <caption className="sr-only">Workspace users and their roles.</caption>
        <thead className="bg-surface/50 text-xs text-muted">
          <tr>
            <th scope="col" className="py-3 pr-6 pl-5 font-semibold">
              User
            </th>
            <th scope="col" className="py-3 pr-5 font-semibold">
              Role
            </th>
            <th scope="col" className="py-3 pr-5 font-semibold">
              Status
            </th>
            <th scope="col" className="py-3 pr-5 font-semibold">
              Member since
            </th>
            <th scope="col" className="py-3 pr-5 font-semibold">
              Added by
            </th>
            <th scope="col" className="pr-4">
              <span className="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {users.map((user) => (
            <UserRow
              key={user.id}
              user={user}
              isCurrentUser={user.id === currentUserId}
              onEdit={onEdit}
              onToggleStatus={onToggleStatus}
              onDelete={onDelete}
            />
          ))}
        </tbody>
      </table>
    </div>
  )
}

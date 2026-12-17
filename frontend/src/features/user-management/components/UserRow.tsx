import { Pencil, Trash2, UserCheck, UserX } from 'lucide-react'
import { Avatar } from '../../../shared/components/Avatar'
import type { ManagedUser } from '../interfaces/userManagement'
import { formatMemberSince } from '../utils/userFormatters'
import { UserRoleBadge } from './UserRoleBadge'
import { UserStatusBadge } from './UserStatusBadge'

interface UserRowProps {
  user: ManagedUser
  isCurrentUser?: boolean
  onEdit?: (user: ManagedUser) => void
  onToggleStatus?: (user: ManagedUser) => void
  onDelete?: (user: ManagedUser) => void
}

const actionClasses =
  'inline-grid size-9 cursor-pointer place-items-center rounded-md text-muted hover:bg-primary/8 hover:text-primary focus-visible:outline-2 focus-visible:outline-focus disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-muted'

export function UserRow({
  user,
  isCurrentUser = false,
  onEdit,
  onToggleStatus,
  onDelete,
}: UserRowProps) {
  const ToggleIcon = user.is_active ? UserX : UserCheck
  const toggleLabel = user.is_active ? 'Deactivate' : 'Activate'
  return (
    <tr className="border-t border-border/45 transition-colors hover:bg-surface">
      <td className="py-3 pr-6 pl-5">
        <div className="flex items-center gap-3">
          <Avatar name={user.full_name} size="sm" />
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-ink">
              {user.full_name}
              {isCurrentUser && (
                <span className="ml-2 rounded bg-primary/8 px-1.5 py-0.5 text-xs font-medium text-primary">
                  You
                </span>
              )}
            </p>
            <p className="mt-0.5 truncate text-xs text-muted">{user.email}</p>
          </div>
        </div>
      </td>
      <td className="py-3 pr-5">
        <UserRoleBadge role={user.role} />
      </td>
      <td className="py-3 pr-5">
        <UserStatusBadge isActive={user.is_active} />
      </td>
      <td className="py-3 pr-5 text-sm whitespace-nowrap">
        <time dateTime={user.created_at}>{formatMemberSince(user.created_at)}</time>
      </td>
      <td className="py-3 pr-5 text-sm whitespace-nowrap">
        {user.added_by ? (
          user.added_by
        ) : (
          <span className="text-muted" title="Not added by another user">
            —
          </span>
        )}
      </td>
      <td className="py-3 pr-4">
        <div className="flex items-center justify-end gap-1">
          <button
            type="button"
            onClick={() => onEdit?.(user)}
            disabled={!onEdit}
            aria-label={`Edit ${user.full_name}`}
            title="Edit user"
            className={actionClasses}
          >
            <Pencil size={17} aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => onToggleStatus?.(user)}
            disabled={!onToggleStatus || isCurrentUser}
            aria-label={`${toggleLabel} ${user.full_name}`}
            title={isCurrentUser ? 'You cannot change your own status' : `${toggleLabel} user`}
            className={actionClasses}
          >
            <ToggleIcon size={17} aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => onDelete?.(user)}
            disabled={!onDelete || isCurrentUser}
            aria-label={`Delete ${user.full_name}`}
            title={isCurrentUser ? 'You cannot delete your own account' : 'Delete user'}
            className={`${actionClasses} hover:bg-danger-soft! hover:text-danger!`}
          >
            <Trash2 size={17} aria-hidden="true" />
          </button>
        </div>
      </td>
    </tr>
  )
}

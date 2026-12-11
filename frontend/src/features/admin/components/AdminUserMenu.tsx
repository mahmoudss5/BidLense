import { ChevronDown, LogOut, UserRound } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Avatar } from '../../../shared/components/Avatar'
import { useAuth } from '../../auth/hooks/useAuth'

export function AdminUserMenu() {
  const { session, signOut } = useAuth()
  if (!session) return null
  const { user } = session
  return (
    <details
      className="group relative shrink-0"
      onKeyDown={(event) => {
        if (event.key === 'Escape') event.currentTarget.open = false
      }}
    >
      <summary
        aria-label="Account menu"
        className="flex cursor-pointer list-none items-center gap-2 rounded-lg p-1 focus-visible:outline-2 focus-visible:outline-focus [&::-webkit-details-marker]:hidden"
      >
        <Avatar name={user.full_name} size="sm" />
        <ChevronDown size={14} className="text-muted" aria-hidden="true" />
      </summary>
      <div className="absolute top-full right-0 z-40 mt-3 w-64 rounded-xl border border-border bg-white p-2 shadow-lg">
        <div className="border-b border-border/60 px-3 py-3">
          <p className="truncate text-sm font-semibold">{user.full_name}</p>
          <p className="mt-1 truncate text-xs text-muted">{user.email}</p>
        </div>
        <Link
          to="/admin/settings"
          className="mt-1 flex items-center gap-2 rounded-md px-3 py-2.5 text-sm hover:bg-surface"
        >
          <UserRound size={16} aria-hidden="true" />
          Your account
        </Link>
        <button
          type="button"
          onClick={signOut}
          className="flex w-full cursor-pointer items-center gap-2 rounded-md px-3 py-2.5 text-left text-sm text-danger hover:bg-danger-soft"
        >
          <LogOut size={16} aria-hidden="true" />
          Sign out
        </button>
      </div>
    </details>
  )
}

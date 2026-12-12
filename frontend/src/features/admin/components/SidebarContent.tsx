import { Building2, CircleHelp, Settings } from 'lucide-react'
import { Link, NavLink } from 'react-router-dom'
import { BrandLogo } from '../../../shared/components/BrandLogo'
import { Avatar } from '../../../shared/components/Avatar'
import { useAuth } from '../../auth/hooks/useAuth'
import { administrationNavigation, workspaceNavigation } from '../config/navigation'
import { NavigationGroup } from './NavigationGroup'

interface SidebarContentProps {
  onHelp: () => void
  onNavigate?: () => void
}

export function SidebarContent({ onHelp, onNavigate }: SidebarContentProps) {
  const { session } = useAuth()
  const name = session?.user.full_name ?? 'Administrator'
  return (
    <div className="flex h-full min-h-0 flex-col overflow-y-auto px-4 py-6">
      <div className="px-2">
        <BrandLogo />
      </div>
      <div className="mx-1 mt-7 mb-8 flex items-center gap-3 rounded-lg border border-border/80 px-3 py-3 text-sm font-medium text-ink">
        <Building2 size={19} className="text-primary" aria-hidden="true" />
        <span>BidLens workspace</span>
      </div>
      <div className="space-y-7">
        <NavigationGroup title="Workspace" items={workspaceNavigation} onNavigate={onNavigate} />
        <div className="border-t border-border/70 pt-6">
          <NavigationGroup
            title="Administration"
            items={administrationNavigation}
            onNavigate={onNavigate}
          />
        </div>
      </div>
      <div className="mt-auto pt-10">
        <NavLink
          to="/admin/settings"
          onClick={onNavigate}
          className={({ isActive }) =>
            `mb-2 flex min-h-10 items-center gap-3 rounded-lg px-3 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-focus ${isActive ? 'bg-primary/10 font-semibold text-primary' : 'text-muted hover:bg-surface hover:text-primary'}`
          }
        >
          <Settings size={19} strokeWidth={1.7} aria-hidden="true" />
          Account settings
        </NavLink>
        <button
          type="button"
          onClick={onHelp}
          className="mb-5 flex cursor-pointer items-center gap-3 px-3 text-sm text-muted hover:text-primary focus-visible:outline-2 focus-visible:outline-focus"
        >
          <CircleHelp size={19} aria-hidden="true" />
          Help & documentation
        </button>
        <Link
          to="/admin/settings"
          onClick={onNavigate}
          className="flex items-center gap-3 border-t border-border/70 px-2 pt-5 focus-visible:outline-2 focus-visible:outline-focus"
        >
          <Avatar name={name} />
          <span className="min-w-0">
            <span className="block truncate text-sm font-semibold text-ink">{name}</span>
            <span className="text-xs text-muted">Administrator</span>
          </span>
        </Link>
      </div>
    </div>
  )
}

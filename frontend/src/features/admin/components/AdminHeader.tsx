import { CircleHelp, Home, Menu, PanelLeftClose, PanelLeftOpen, Search } from 'lucide-react'
import { Link } from 'react-router-dom'
import { SearchField } from '../../../shared/components/SearchField'
import { useDocumentFilters } from '../../documents/hooks/useDocumentFilters'
import type { AdminPage } from '../config/navigation'
import { AdminUserMenu } from './AdminUserMenu'

interface AdminHeaderProps {
  page: AdminPage
  isSidebarOpen: boolean
  onToggleSidebar: () => void
  onOpenNavigation: () => void
  onHelp: () => void
}

export function AdminHeader({
  page,
  isSidebarOpen,
  onToggleSidebar,
  onOpenNavigation,
  onHelp,
}: AdminHeaderProps) {
  const { filters, updateFilter } = useDocumentFilters()
  const isSettings = page === 'settings'
  const isAuditLog = page === 'audit-log'
  const isUsers = page === 'users'
  const isAdministration = isAuditLog || isUsers
  const SidebarIcon = isSidebarOpen ? PanelLeftClose : PanelLeftOpen
  return (
    <header
      className={`sticky top-0 z-20 flex items-center justify-between gap-4 border-b border-border/60 bg-white px-5 sm:px-8 ${isSettings ? 'h-14' : 'h-16'}`}
    >
      <div className="flex min-w-0 items-center gap-3 text-sm text-muted">
        <button
          type="button"
          onClick={onOpenNavigation}
          aria-label="Open navigation"
          className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-md hover:bg-surface lg:hidden"
        >
          <Menu size={21} aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={onToggleSidebar}
          aria-label={isSidebarOpen ? 'Collapse sidebar' : 'Expand sidebar'}
          aria-expanded={isSidebarOpen}
          aria-controls="desktop-sidebar"
          className="hidden size-9 shrink-0 cursor-pointer place-items-center rounded-md text-primary hover:bg-surface focus-visible:outline-2 focus-visible:outline-focus lg:grid"
        >
          <SidebarIcon size={20} aria-hidden="true" />
        </button>
        <Home size={17} className="hidden shrink-0 text-primary sm:block" aria-hidden="true" />
        <span className="hidden sm:inline">/</span>
        {isSettings ? (
          <Link to="/account" className="hidden hover:text-primary md:inline">
            Account
          </Link>
        ) : (
          <span className="hidden md:inline">
            {isAdministration ? 'Administration' : 'Workspace'}
          </span>
        )}
        <span className="hidden md:inline">/</span>
        <span className="truncate text-ink">
          {isSettings
            ? 'Settings'
            : isAuditLog
              ? 'Audit log'
              : isUsers
                ? 'User management'
                : 'Tender documents'}
        </span>
      </div>
      <div className="flex items-center gap-3 sm:gap-5">
        {!isAdministration && (
          <div className="hidden w-64 xl:block">
            {isSettings ? (
              <form role="search" action="/admin" className="relative">
                <Search
                  size={17}
                  className="pointer-events-none absolute top-2.5 left-3 text-muted"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  name="q"
                  aria-label="Search workspace documents"
                  placeholder="Search workspace"
                  className="h-9 w-full rounded-md border border-border bg-surface pr-3 pl-9 text-sm placeholder:text-muted focus:border-primary focus:ring-2 focus:ring-primary/15 focus:outline-none"
                />
              </form>
            ) : (
              <SearchField
                label="Search workspace documents"
                placeholder="Search workspace"
                value={filters.search}
                onChange={(value) => updateFilter('q', value)}
              />
            )}
          </div>
        )}
        <button
          type="button"
          onClick={onHelp}
          aria-label="Help and documentation"
          className="grid size-8 cursor-pointer place-items-center rounded-full text-muted hover:bg-surface hover:text-primary"
        >
          <CircleHelp size={20} aria-hidden="true" />
        </button>
        <AdminUserMenu />
      </div>
    </header>
  )
}

import { CircleHelp, Home, Menu } from 'lucide-react'
import { SearchField } from '../../../shared/components/SearchField'
import { useDocumentFilters } from '../../documents/hooks/useDocumentFilters'
import { AdminUserMenu } from './AdminUserMenu'

interface AdminHeaderProps {
  onOpenNavigation: () => void
  onHelp: () => void
}

export function AdminHeader({ onOpenNavigation, onHelp }: AdminHeaderProps) {
  const { filters, updateFilter } = useDocumentFilters()
  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-border/60 bg-white px-5 sm:px-8">
      <div className="flex min-w-0 items-center gap-3 text-sm text-muted">
        <button
          type="button"
          onClick={onOpenNavigation}
          aria-label="Open navigation"
          className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-md hover:bg-surface lg:hidden"
        >
          <Menu size={21} aria-hidden="true" />
        </button>
        <Home size={17} className="hidden shrink-0 text-primary sm:block" aria-hidden="true" />
        <span className="hidden sm:inline">/</span>
        <span className="hidden md:inline">Workspace</span>
        <span className="hidden md:inline">/</span>
        <span className="truncate text-ink">Tender documents</span>
      </div>
      <div className="flex items-center gap-3 sm:gap-5">
        <div className="hidden w-64 xl:block">
          <SearchField
            label="Search workspace documents"
            placeholder="Search workspace"
            value={filters.search}
            onChange={(value) => updateFilter('q', value)}
          />
        </div>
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

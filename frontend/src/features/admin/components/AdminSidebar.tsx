import { SidebarContent } from './SidebarContent'

interface AdminSidebarProps {
  isOpen: boolean
  onHelp: () => void
}

export function AdminSidebar({ isOpen, onHelp }: AdminSidebarProps) {
  return (
    <aside
      id="desktop-sidebar"
      className={`fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-border/70 bg-white ${isOpen ? 'lg:block' : ''}`}
      hidden={!isOpen}
      aria-label="Admin sidebar"
    >
      <SidebarContent onHelp={onHelp} />
    </aside>
  )
}

import { SidebarContent } from './SidebarContent'

export function AdminSidebar({ onHelp }: { onHelp: () => void }) {
  return (
    <aside
      className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-border/70 bg-white lg:block"
      aria-label="Admin sidebar"
    >
      <SidebarContent onHelp={onHelp} />
    </aside>
  )
}

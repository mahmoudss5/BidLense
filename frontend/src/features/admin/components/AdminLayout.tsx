import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import { UploadGuidelinesDialog } from '../../documents/components/UploadGuidelinesDialog'
import type { AdminPage } from '../config/navigation'
import { AdminHeader } from './AdminHeader'
import { AdminSidebar } from './AdminSidebar'
import { MobileSidebar } from './MobileSidebar'

export function AdminLayout({ page = 'documents' }: { page?: AdminPage }) {
  const [isNavigationOpen, setIsNavigationOpen] = useState(false)
  const [isSidebarOpen, setIsSidebarOpen] = useState(true)
  const [isGuidelinesOpen, setIsGuidelinesOpen] = useState(false)
  const openGuidelines = () => setIsGuidelinesOpen(true)
  return (
    <div
      className={`min-h-svh ${isSidebarOpen ? 'lg:pl-64' : ''} ${page === 'settings' ? 'bg-slate-100' : 'bg-surface'}`}
    >
      <a
        href="#admin-content"
        className="sr-only z-50 rounded-md bg-white p-3 text-primary focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
      >
        Skip to main content
      </a>
      <AdminSidebar isOpen={isSidebarOpen} onHelp={openGuidelines} />
      <AdminHeader
        page={page}
        isSidebarOpen={isSidebarOpen}
        onToggleSidebar={() => setIsSidebarOpen((open) => !open)}
        onHelp={openGuidelines}
        onOpenNavigation={() => setIsNavigationOpen(true)}
      />
      <main id="admin-content" className="mx-auto max-w-[90rem] px-5 py-7 sm:px-8 sm:py-8">
        <Outlet context={{ openGuidelines }} />
      </main>
      <MobileSidebar
        isOpen={isNavigationOpen}
        onClose={() => setIsNavigationOpen(false)}
        onHelp={openGuidelines}
      />
      <UploadGuidelinesDialog
        isOpen={isGuidelinesOpen}
        onClose={() => setIsGuidelinesOpen(false)}
      />
    </div>
  )
}

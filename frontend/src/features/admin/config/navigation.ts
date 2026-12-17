import { UploadCloud, Layers, Database, Files, Box, Users, ClipboardList } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

export type AdminPage = 'documents' | 'settings' | 'audit-log' | 'users'

export interface NavigationItem {
  label: string
  icon: LucideIcon
  to?: string
}
export const workspaceNavigation: NavigationItem[] = [
  { label: 'Upload tenders', icon: UploadCloud, to: '/admin' },
  { label: 'Upload products', icon: Layers },
  { label: 'Historical data', icon: Database },
  { label: 'Templates', icon: Files },
  { label: 'Product catalogue', icon: Box },
]
export const administrationNavigation: NavigationItem[] = [
  { label: 'User management', icon: Users, to: '/admin/users' },
  { label: 'Audit log', icon: ClipboardList, to: '/admin/audit-log' },
]

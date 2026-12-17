import { ShieldCheck, UserRound } from 'lucide-react'
import { userRoleLabels } from '../config/userManagement'
import type { UserRole } from '../interfaces/userManagement'

const roles = {
  admin: { icon: ShieldCheck, classes: 'bg-primary/10 text-primary' },
  user: { icon: UserRound, classes: 'bg-slate-100 text-slate-600' },
}

export function UserRoleBadge({ role }: { role: UserRole }) {
  const { icon: Icon, classes } = roles[role]
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium whitespace-nowrap ${classes}`}
    >
      <Icon size={14} aria-hidden="true" />
      {userRoleLabels[role]}
    </span>
  )
}

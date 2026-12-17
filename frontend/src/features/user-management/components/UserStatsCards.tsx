import { ShieldCheck, UserCheck, UserX, Users } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { UserStats } from '../interfaces/userManagement'

interface UserStatsCardsProps {
  stats: UserStats | null
  isLoading?: boolean
}

interface StatCard {
  label: string
  value: number | undefined
  icon: LucideIcon
  iconClasses: string
}

export function UserStatsCards({ stats, isLoading = false }: UserStatsCardsProps) {
  const cards: StatCard[] = [
    {
      label: 'Total users',
      value: stats?.total_users,
      icon: Users,
      iconClasses: 'bg-primary/10 text-primary',
    },
    {
      label: 'Active',
      value: stats?.active_users,
      icon: UserCheck,
      iconClasses: 'bg-emerald-50 text-emerald-700',
    },
    {
      label: 'Inactive',
      value: stats?.inactive_users,
      icon: UserX,
      iconClasses: 'bg-slate-100 text-slate-600',
    },
    {
      label: 'Admins',
      value: stats?.admin_users,
      icon: ShieldCheck,
      iconClasses: 'bg-sky-50 text-sky-700',
    },
  ]

  return (
    <section
      aria-label="User statistics"
      aria-busy={isLoading}
      className="mb-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4"
    >
      {cards.map(({ label, value, icon: Icon, iconClasses }) => (
        <div
          key={label}
          className="flex items-center gap-4 rounded-lg border border-border/70 bg-white p-4"
        >
          <span className={`grid size-11 shrink-0 place-items-center rounded-lg ${iconClasses}`}>
            <Icon size={21} aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="text-sm text-muted">{label}</p>
            {isLoading ? (
              <span
                className="mt-1 block h-7 w-12 animate-pulse rounded bg-surface motion-reduce:animate-none"
                aria-hidden="true"
              />
            ) : (
              <p className="text-2xl font-bold tracking-tight tabular-nums">{value ?? '—'}</p>
            )}
          </div>
        </div>
      ))}
    </section>
  )
}

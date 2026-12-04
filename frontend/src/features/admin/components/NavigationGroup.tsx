import { NavLink } from 'react-router-dom'
import type { NavigationItem } from '../config/navigation'

interface NavigationGroupProps {
  title: string
  items: NavigationItem[]
  onNavigate?: () => void
}

export function NavigationGroup({ title, items, onNavigate }: NavigationGroupProps) {
  return (
    <nav aria-label={title}>
      <p className="mb-3 px-3 text-xs font-semibold tracking-[0.06em] text-muted uppercase">
        {title}
      </p>
      <ul className="space-y-1">
        {items.map(({ label, icon: Icon, to }) => (
          <li key={label}>
            {to ? (
              <NavLink
                to={to}
                onClick={onNavigate}
                end
                className={({ isActive }) =>
                  `flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-focus ${isActive ? 'bg-primary/10 font-semibold text-primary' : 'text-muted hover:bg-surface'}`
                }
              >
                <Icon size={19} strokeWidth={1.7} aria-hidden="true" />
                {label}
              </NavLink>
            ) : (
              <button
                type="button"
                disabled
                title="This screen is coming next"
                className="flex min-h-11 w-full items-center gap-3 rounded-lg px-3 text-left text-sm text-muted/80 disabled:cursor-not-allowed"
              >
                <Icon size={19} strokeWidth={1.7} aria-hidden="true" />
                <span className="flex-1">{label}</span>
                <span className="text-xs text-muted/70">Soon</span>
              </button>
            )}
          </li>
        ))}
      </ul>
    </nav>
  )
}

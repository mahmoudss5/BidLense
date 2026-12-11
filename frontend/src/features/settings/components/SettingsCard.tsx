import type { ReactNode } from 'react'

interface SettingsCardProps {
  title: string
  description?: string
  icon?: ReactNode
  className?: string
  children: ReactNode
}

export function SettingsCard({
  title,
  description,
  icon,
  className = '',
  children,
}: SettingsCardProps) {
  return (
    <section className={`rounded-xl border border-border bg-white px-5 py-5 sm:px-6 ${className}`}>
      <h2 className="flex items-center gap-2.5 text-xl font-bold tracking-tight sm:text-2xl">
        {icon}
        {title}
      </h2>
      {description && <p className="mt-0.5 text-sm leading-6 text-muted">{description}</p>}
      {children}
    </section>
  )
}

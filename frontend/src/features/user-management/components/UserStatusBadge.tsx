export function UserStatusBadge({ isActive }: { isActive: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-2 rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap ${isActive ? 'bg-emerald-50 text-emerald-800' : 'bg-slate-100 text-slate-600'}`}
    >
      <span className="size-1.5 rounded-full bg-current" aria-hidden="true" />
      {isActive ? 'Active' : 'Inactive'}
    </span>
  )
}

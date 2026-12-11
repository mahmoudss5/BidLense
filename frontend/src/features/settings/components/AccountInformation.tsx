import { LockKeyhole } from 'lucide-react'
import { SettingsCard } from './SettingsCard'

interface AccountInformationProps {
  role: string
  isActive: boolean
  memberSince: string
  addedBy: string | null
}

export function AccountInformation({
  role,
  isActive,
  memberSince,
  addedBy,
}: AccountInformationProps) {
  return (
    <SettingsCard title="Account information">
      <dl className="mt-4 divide-y divide-border border-b border-border text-sm">
        <div className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] items-center gap-3 py-2.5">
          <dt className="font-semibold">Role</dt>
          <dd>
            <span className="inline-flex rounded-full bg-primary/10 px-3 py-1 font-medium text-primary">
              {role}
            </span>
          </dd>
        </div>
        <div className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] items-center gap-3 py-2.5">
          <dt className="font-semibold">Status</dt>
          <dd>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-medium ${isActive ? 'bg-green-50 text-green-800' : 'bg-surface text-muted'}`}
            >
              <span className="size-2 rounded-full bg-current" aria-hidden="true" />
              {isActive ? 'Active' : 'Inactive'}
            </span>
          </dd>
        </div>
        <div className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] items-center gap-3 py-2.5">
          <dt className="font-semibold">Member since</dt>
          <dd>{memberSince}</dd>
        </div>
        {addedBy && (
          <div className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] items-center gap-3 py-2.5">
            <dt className="font-semibold">Added by</dt>
            <dd>{addedBy}</dd>
          </div>
        )}
        <div className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] items-center gap-3 py-2.5">
          <dt className="font-semibold">Workspace</dt>
          <dd>BidLens workspace</dd>
        </div>
      </dl>
      <p className="mt-5 flex items-start gap-2.5 text-sm leading-5 text-muted">
        <LockKeyhole size={17} className="shrink-0" aria-hidden="true" />
        Your role is managed by a workspace administrator.
      </p>
    </SettingsCard>
  )
}

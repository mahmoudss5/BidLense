import { LockKeyhole } from 'lucide-react'
import { Avatar } from '../../../shared/components/Avatar'
import { TextField } from '../../../shared/components/TextField'
import { SettingsCard } from './SettingsCard'

interface ProfileDetailsProps {
  name: string
  email: string
  role: string
}

export function ProfileDetails({ name, email, role }: ProfileDetailsProps) {
  return (
    <SettingsCard title="Profile details" description="Your name and sign-in details.">
      <div className="my-4 flex items-center gap-4">
        <Avatar name={name} size="lg" />
        <div className="min-w-0">
          <p className="text-lg font-semibold wrap-break-word">{name}</p>
          <p className="text-sm text-muted">{role}</p>
        </div>
      </div>
      <div className="space-y-4">
        <TextField
          compact
          label="Full name"
          name="full_name"
          autoComplete="name"
          defaultValue={name}
          minLength={2}
          maxLength={120}
          required
        />
        <div>
          <TextField
            compact
            label="Email address"
            type="email"
            autoComplete="email"
            value={email}
            readOnly
            aria-describedby="settings-email-help"
            leadingContent={<LockKeyhole size={17} aria-hidden="true" />}
            className="read-only:bg-surface"
          />
          <p id="settings-email-help" className="mt-1.5 text-sm text-muted">
            Contact your administrator to change your email.
          </p>
        </div>
      </div>
    </SettingsCard>
  )
}

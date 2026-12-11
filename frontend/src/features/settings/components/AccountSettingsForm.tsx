import { useId } from 'react'
import type { SubmitEvent } from 'react'
import { Button } from '../../../shared/components/Button'
import type { SettingsFeedback, UserSettings } from '../interfaces/settings'
import { AccountInformation } from './AccountInformation'
import { ChangePassword } from './ChangePassword'
import { Preferences } from './Preferences'
import { ProfileDetails } from './ProfileDetails'

interface AccountSettingsFormProps {
  settings: UserSettings
  readOnly: boolean
  isSaving: boolean
  feedback: SettingsFeedback | null
  onSubmit: (event: SubmitEvent<HTMLFormElement>) => void | Promise<void>
  onReset: () => void
}

export function AccountSettingsForm({
  settings,
  readOnly,
  isSaving,
  feedback,
  onSubmit,
  onReset,
}: AccountSettingsFormProps) {
  const profileFormId = useId()
  const role = settings.role === 'admin' ? 'Administrator' : 'User'
  const memberSince = new Date(settings.member_since).toLocaleDateString('en', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })

  return (
    <div>
      <div className="grid min-w-0 gap-5 xl:grid-cols-[minmax(0,1.38fr)_minmax(0,1fr)]">
        <div className="flex flex-col gap-5">
          <form
            id={profileFormId}
            aria-label="Profile details"
            method="post"
            onSubmit={onSubmit}
            onReset={onReset}
          >
            <fieldset disabled={readOnly || isSaving} className="min-w-0">
              <ProfileDetails
                key={settings.full_name}
                name={settings.full_name}
                email={settings.email}
                role={role}
              />
            </fieldset>
          </form>
          <ChangePassword readOnly={readOnly} />
        </div>
        <div className="flex flex-col gap-5">
          <AccountInformation
            role={role}
            isActive={settings.status === 'Active'}
            memberSince={memberSince}
            addedBy={settings.added_by}
          />
          <Preferences />
        </div>
      </div>
      <footer className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-5">
        <p
          role={feedback?.error ? 'alert' : 'status'}
          className={feedback?.error ? 'text-sm text-danger' : 'text-sm text-muted'}
        >
          {feedback?.message ?? 'Changes apply to your account only.'}
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <Button
            type="reset"
            form={profileFormId}
            variant="secondary"
            className="min-w-28"
            disabled={readOnly || isSaving}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            form={profileFormId}
            className="min-w-36"
            disabled={readOnly}
            isLoading={isSaving}
          >
            {isSaving ? 'Saving…' : 'Save changes'}
          </Button>
        </div>
      </footer>
    </div>
  )
}

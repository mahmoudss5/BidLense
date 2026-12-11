import { LockKeyhole } from 'lucide-react'
import { useId } from 'react'
import { Button } from '../../../shared/components/Button'
import { PasswordField } from '../../../shared/components/PasswordField'
import { useChangePassword } from '../hooks/useChangePassword'
import { SettingsCard } from './SettingsCard'

export function ChangePassword({ readOnly = false }: { readOnly?: boolean }) {
  const password = useChangePassword(readOnly)
  const formId = useId()
  return (
    <SettingsCard
      title="Password"
      description="Choose a strong password to keep your account secure."
      icon={<LockKeyhole size={22} className="text-primary" aria-hidden="true" />}
    >
      <Button
        type="button"
        variant="secondary"
        className="mt-4"
        aria-expanded={password.isOpen}
        aria-controls={formId}
        onClick={password.toggle}
        disabled={readOnly || password.isSaving}
      >
        Change password
      </Button>
      {password.isOpen && (
        <form
          id={formId}
          aria-label="Change password"
          onSubmit={password.handleSubmit}
          className="mt-5"
        >
          <fieldset disabled={readOnly || password.isSaving} className="space-y-4">
            <PasswordField
              compact
              label="Old password"
              name="old_password"
              autoComplete="current-password"
              placeholder="Enter your old password"
              maxLength={128}
              required
              autoFocus
            />
            <div>
              <PasswordField
                compact
                label="New password"
                name="password"
                autoComplete="new-password"
                placeholder="Enter new password"
                minLength={8}
                maxLength={128}
                required
                aria-describedby="settings-password-length"
              />
              <p id="settings-password-length" className="mt-1.5 text-sm text-muted">
                Use at least 8 characters.
              </p>
            </div>
            <div>
              <PasswordField
                compact
                label="Confirm new password"
                name="confirm_password"
                autoComplete="new-password"
                placeholder="Re-enter new password"
                required
              />
            </div>
          </fieldset>
          <div className="mt-5 flex flex-wrap gap-3">
            <Button
              type="button"
              variant="secondary"
              onClick={password.close}
              disabled={password.isSaving}
            >
              Cancel
            </Button>
            <Button type="submit" isLoading={password.isSaving} disabled={readOnly}>
              {password.isSaving ? 'Updating password…' : 'Update password'}
            </Button>
          </div>
        </form>
      )}
      {password.feedback && (
        <p
          role={password.feedback.error ? 'alert' : 'status'}
          className={`mt-4 text-sm ${password.feedback.error ? 'text-danger' : 'text-muted'}`}
        >
          {password.feedback.message}
        </p>
      )}
    </SettingsCard>
  )
}

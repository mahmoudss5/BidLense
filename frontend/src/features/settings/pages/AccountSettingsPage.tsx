import { Button } from '../../../shared/components/Button'
import { AccountSettingsForm } from '../components/AccountSettingsForm'
import { useAccountSettings } from '../hooks/useAccountSettings'

export function AccountSettingsPage({ readOnly = false }: { readOnly?: boolean }) {
  const account = useAccountSettings(readOnly)

  return (
    <>
      <header className="mb-6">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Account settings</h1>
        <p className="mt-1 text-base text-muted">
          Manage your profile, security, and workspace preferences.
        </p>
      </header>
      {account.settings ? (
        <AccountSettingsForm
          key={account.userId}
          settings={account.settings}
          readOnly={readOnly}
          isSaving={account.isSaving}
          feedback={account.feedback}
          onSubmit={account.handleSubmit}
          onReset={account.clearFeedback}
        />
      ) : account.loadError ? (
        <div
          role="alert"
          className="rounded-lg border border-danger-border bg-danger-soft p-5 text-sm text-danger"
        >
          <p>{account.loadError}</p>
          <Button variant="secondary" onClick={account.retry} className="mt-3">
            Try again
          </Button>
        </div>
      ) : (
        <p role="status" className="text-sm text-muted">
          Loading account settings…
        </p>
      )}
    </>
  )
}

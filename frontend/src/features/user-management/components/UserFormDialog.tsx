import { useId } from 'react'
import type { SyntheticEvent } from 'react'
import { Button } from '../../../shared/components/Button'
import { Modal } from '../../../shared/components/Modal'
import { PasswordField } from '../../../shared/components/PasswordField'
import { SelectField } from '../../../shared/components/SelectField'
import { TextField } from '../../../shared/components/TextField'
import { userRoleLabels } from '../config/userManagement'
import type { ManagedUser, UserFormValues, UserRole } from '../interfaces/userManagement'

interface UserFormDialogProps {
  isOpen: boolean
  /** Pass a user to edit them; omit to create a new one. */
  user?: ManagedUser | null
  isSaving?: boolean
  error?: string | null
  onSubmit?: (values: UserFormValues) => void
  onClose: () => void
}

export function UserFormDialog({
  isOpen,
  user = null,
  isSaving = false,
  error = null,
  onSubmit,
  onClose,
}: UserFormDialogProps) {
  return (
    <Modal isOpen={isOpen} title={user ? 'Edit user' : 'Add user'} onClose={onClose}>
      {/* Mounted only while open so the uncontrolled fields reset every time. */}
      {isOpen && (
        <UserForm
          user={user}
          isSaving={isSaving}
          error={error}
          onSubmit={onSubmit}
          onCancel={onClose}
        />
      )}
    </Modal>
  )
}

interface UserFormProps {
  user: ManagedUser | null
  isSaving: boolean
  error: string | null
  onSubmit?: (values: UserFormValues) => void
  onCancel: () => void
}

function UserForm({ user, isSaving, error, onSubmit, onCancel }: UserFormProps) {
  const isEditing = user !== null
  const passwordHintId = useId()

  function handleSubmit(event: SyntheticEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    onSubmit?.({
      full_name: String(data.get('full_name') ?? '').trim(),
      email: String(data.get('email') ?? '')
        .trim()
        .toLowerCase(),
      password: String(data.get('password') ?? ''),
      role: String(data.get('role')) as UserRole,
      is_active: data.get('is_active') === 'on',
    })
  }

  return (
    <form aria-label={isEditing ? 'Edit user' : 'Add user'} onSubmit={handleSubmit}>
      <fieldset disabled={isSaving} className="space-y-4">
        <TextField
          compact
          label="Full name"
          name="full_name"
          autoComplete="off"
          placeholder="e.g. Mariam Ashraf"
          defaultValue={user?.full_name}
          minLength={2}
          maxLength={120}
          required
          autoFocus
        />
        <TextField
          compact
          label="Email address"
          name="email"
          type="email"
          autoComplete="off"
          placeholder="name@company.com"
          defaultValue={user?.email}
          required
        />
        <div>
          <PasswordField
            compact
            label={isEditing ? 'New password' : 'Password'}
            name="password"
            autoComplete="new-password"
            placeholder={isEditing ? 'Leave blank to keep current password' : 'Enter a password'}
            minLength={8}
            maxLength={128}
            required={!isEditing}
            aria-describedby={passwordHintId}
          />
          <p id={passwordHintId} className="mt-1.5 text-sm text-muted">
            {isEditing ? 'Only fill this in to reset the password. ' : ''}Use at least 8 characters.
          </p>
        </div>
        <SelectField label="Role" showLabel name="role" defaultValue={user?.role ?? 'user'}>
          {Object.entries(userRoleLabels).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </SelectField>
        <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-border/70 p-3">
          <input
            type="checkbox"
            name="is_active"
            defaultChecked={user?.is_active ?? true}
            className="mt-0.5 size-4 shrink-0 cursor-pointer rounded border-border accent-primary focus-visible:outline-2 focus-visible:outline-focus"
          />
          <span>
            <span className="block text-sm font-semibold">Account is active</span>
            <span className="mt-0.5 block text-sm text-muted">
              Inactive users cannot sign in to the workspace.
            </span>
          </span>
        </label>
      </fieldset>

      {error && (
        <p
          role="alert"
          className="mt-4 rounded-lg border border-danger-border bg-danger-soft p-3 text-sm text-danger"
        >
          {error}
        </p>
      )}

      <div className="mt-6 flex flex-wrap justify-end gap-3">
        <Button type="button" variant="secondary" onClick={onCancel} disabled={isSaving}>
          Cancel
        </Button>
        <Button type="submit" isLoading={isSaving}>
          {isEditing ? 'Save changes' : 'Create user'}
        </Button>
      </div>
    </form>
  )
}

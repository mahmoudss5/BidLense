import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { AuthContext } from '../../auth/context/AuthContext'
import type { AuthContextValue } from '../../auth/interfaces/auth'
import { authStorage } from '../../auth/services/authStorage'
import { jsonResponse, testToken, testUser } from '../../../test/fixtures'
import { userSettingsQueryKey } from '../hooks/useAccountSettings'
import type { UserSettings } from '../interfaces/settings'
import { AccountSettingsPage } from './AccountSettingsPage'

const settings: UserSettings = {
  full_name: testUser.full_name,
  email: testUser.email,
  role: testUser.role,
  status: 'Active',
  member_since: testUser.created_at,
  added_by: 'Workspace administrator',
}

function renderSettings(readOnly = false) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: Infinity } },
  })
  if (readOnly) client.setQueryData(userSettingsQueryKey(testUser.id), settings)
  const authentication: AuthContextValue = {
    session: { user: testUser, expiresAt: Date.now() + 60000 },
    isInitializing: false,
    initializationError: null,
    signIn: vi.fn(async () => {}),
    signOut: vi.fn(),
  }
  return render(
    <QueryClientProvider client={client}>
      <AuthContext.Provider value={authentication}>
        <AccountSettingsPage readOnly={readOnly} />
      </AuthContext.Provider>
    </QueryClientProvider>,
  )
}

describe('account settings', () => {
  const fetchMock = vi.fn<typeof fetch>()

  beforeEach(() => {
    fetchMock.mockReset().mockImplementation(async () => jsonResponse(settings))
    vi.stubGlobal('fetch', fetchMock)
    authStorage.save({ accessToken: testToken.access_token, expiresAt: Date.now() + 60000 })
  })

  it('loads account settings through the authenticated service and renders the cards', async () => {
    renderSettings()
    expect(await screen.findByRole('textbox', { name: 'Full name' })).toHaveValue(
      testUser.full_name,
    )
    expect(screen.getByRole('textbox', { name: 'Email address' })).toHaveValue(testUser.email)
    expect(screen.getByRole('textbox', { name: 'Email address' })).toHaveAttribute('readonly')
    expect(screen.getByText('Workspace administrator')).toBeVisible()
    expect(screen.getByLabelText('Language')).toBeDisabled()
    expect(screen.getByLabelText('Time zone')).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Change password' })).toHaveAttribute(
      'aria-expanded',
      'false',
    )
    expect(screen.queryByLabelText('Old password')).not.toBeInTheDocument()
    expect(fetchMock).toHaveBeenCalledTimes(1)
    const [url, options] = fetchMock.mock.calls[0]
    expect(url).toBe('/api/v1/users/settings')
    expect(new Headers(options?.headers).get('Authorization')).toBe(
      `Bearer ${testToken.access_token}`,
    )
  })

  it('keeps the loading state visible until settings arrive', async () => {
    let respond: (response: Response) => void = () => {}
    fetchMock.mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          respond = resolve
        }),
    )
    renderSettings()
    expect(screen.getByRole('status')).toHaveTextContent('Loading account settings')
    expect(screen.queryByRole('button', { name: 'Save changes' })).not.toBeInTheDocument()
    respond(jsonResponse(settings))
    expect(await screen.findByRole('textbox', { name: 'Full name' })).toBeVisible()
  })

  it('shows a loading error and can retry the settings request', async () => {
    const user = userEvent.setup()
    fetchMock.mockResolvedValueOnce(jsonResponse({ detail: 'Unavailable' }, 503))
    renderSettings()
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'The server could not complete your request',
    )
    await user.click(screen.getByRole('button', { name: 'Try again' }))
    expect(await screen.findByRole('textbox', { name: 'Full name' })).toHaveValue(
      testUser.full_name,
    )
    expect(fetchMock).toHaveBeenCalledTimes(2)
  })

  it('saves only a changed name and uses the server response as the new form default', async () => {
    const user = userEvent.setup()
    fetchMock
      .mockResolvedValueOnce(jsonResponse(settings))
      .mockResolvedValueOnce(jsonResponse({ ...testUser, full_name: 'Updated Analyst' }))
    renderSettings()
    const name = await screen.findByRole('textbox', { name: 'Full name' })
    await user.clear(name)
    await user.type(name, ' Updated Analyst ')
    await user.click(screen.getByRole('button', { name: 'Save changes' }))
    expect(await screen.findByText('Account settings saved.')).toBeVisible()
    await waitFor(() =>
      expect(screen.getByRole('textbox', { name: 'Full name' })).toHaveValue('Updated Analyst'),
    )
    const [url, options] = fetchMock.mock.calls[1]
    expect(url).toBe('/api/v1/users/me')
    expect(options?.method).toBe('PATCH')
    expect(JSON.parse(String(options?.body))).toEqual({ full_name: 'Updated Analyst' })
    await user.click(screen.getByRole('button', { name: 'Save changes' }))
    expect(await screen.findByText('There are no changes to save.')).toBeVisible()
    expect(fetchMock).toHaveBeenCalledTimes(2)
  })

  it('does not submit an unchanged account', async () => {
    const user = userEvent.setup()
    renderSettings()
    await user.click(await screen.findByRole('button', { name: 'Save changes' }))
    expect(screen.getByRole('status')).toHaveTextContent('There are no changes to save.')
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })

  it('validates short names in the hook before calling the service', async () => {
    const user = userEvent.setup()
    renderSettings()
    const name = await screen.findByRole('textbox', { name: 'Full name' })
    await user.clear(name)
    await user.type(name, 'A')
    fireEvent.submit(screen.getByRole('form', { name: 'Profile details' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('at least two characters')
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })

  it('rejects password confirmation mismatches without submitting', async () => {
    const user = userEvent.setup()
    renderSettings()
    await user.click(await screen.findByRole('button', { name: 'Change password' }))
    await user.type(screen.getByLabelText('Old password'), 'OldPassword123!')
    await user.type(screen.getByLabelText('New password'), 'NewPassword123!')
    await user.type(screen.getByLabelText('Confirm new password'), 'OtherPassword123!')
    await user.click(screen.getByRole('button', { name: 'Update password' }))
    expect(screen.getByRole('alert')).toHaveTextContent('The new passwords must match.')
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })

  it('submits exact old and new passwords separately from the profile and collapses after saving', async () => {
    const user = userEvent.setup()
    fetchMock
      .mockResolvedValueOnce(jsonResponse(settings))
      .mockResolvedValueOnce(jsonResponse(testUser))
    renderSettings()
    const name = await screen.findByRole('textbox', { name: 'Full name' })
    await user.clear(name)
    await user.type(name, 'Unsaved Name')
    await user.click(screen.getByRole('button', { name: 'Change password' }))
    const oldPassword = ' OldPassword123! '
    const password = ' NewPassword123! '
    await user.type(screen.getByLabelText('Old password'), oldPassword)
    await user.type(screen.getByLabelText('New password'), password)
    await user.type(screen.getByLabelText('Confirm new password'), password)
    await user.click(screen.getByRole('button', { name: 'Update password' }))
    expect(await screen.findByText('Password changed successfully.')).toBeVisible()
    const [url, options] = fetchMock.mock.calls[1]
    expect(url).toBe('/api/v1/users/me')
    expect(options?.method).toBe('PATCH')
    expect(JSON.parse(String(options?.body))).toEqual({ old_password: oldPassword, password })
    expect(new Headers(options?.headers).get('Authorization')).toBe(
      `Bearer ${testToken.access_token}`,
    )
    expect(name).toHaveValue('Unsaved Name')
    expect(screen.queryByLabelText('Old password')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Change password' })).toHaveAttribute(
      'aria-expanded',
      'false',
    )
    await user.click(screen.getByRole('button', { name: 'Change password' }))
    expect(screen.getByLabelText('Old password')).toHaveValue('')
    expect(screen.getByLabelText('New password')).toHaveValue('')
    expect(screen.getByLabelText('Confirm new password')).toHaveValue('')
  })

  it('cancels unsaved fields and clears validation feedback', async () => {
    const user = userEvent.setup()
    renderSettings()
    const name = await screen.findByRole('textbox', { name: 'Full name' })
    await user.clear(name)
    await user.type(name, 'A')
    fireEvent.submit(screen.getByRole('form', { name: 'Profile details' }))
    expect(screen.getByRole('alert')).toBeVisible()
    await user.click(screen.getByRole('button', { name: 'Cancel' }))
    expect(name).toHaveValue(testUser.full_name)
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })

  it('keeps unsaved inputs and displays backend errors after a failed save', async () => {
    const user = userEvent.setup()
    fetchMock
      .mockResolvedValueOnce(jsonResponse(settings))
      .mockResolvedValueOnce(jsonResponse({ detail: 'Unable to update profile.' }, 400))
    renderSettings()
    const name = await screen.findByRole('textbox', { name: 'Full name' })
    await user.clear(name)
    await user.type(name, 'Unsaved Name')
    await user.click(screen.getByRole('button', { name: 'Save changes' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Unable to update profile.')
    expect(name).toHaveValue('Unsaved Name')
    expect(screen.getByRole('button', { name: 'Save changes' })).toBeEnabled()
  })

  it('disables editing and duplicate submissions while saving', async () => {
    const user = userEvent.setup()
    let respond: (response: Response) => void = () => {}
    fetchMock.mockResolvedValueOnce(jsonResponse(settings)).mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          respond = resolve
        }),
    )
    renderSettings()
    const name = await screen.findByRole('textbox', { name: 'Full name' })
    await user.clear(name)
    await user.type(name, 'Updated Analyst')
    await user.click(screen.getByRole('button', { name: 'Save changes' }))
    expect(screen.getByRole('button', { name: 'Saving…' })).toBeDisabled()
    expect(name).toBeDisabled()
    fireEvent.submit(screen.getByRole('form', { name: 'Profile details' }))
    expect(fetchMock).toHaveBeenCalledTimes(2)
    respond(jsonResponse({ ...testUser, full_name: 'Updated Analyst' }))
    expect(await screen.findByText('Account settings saved.')).toBeVisible()
  })

  it('renders the cached read-only preview without network requests or enabled save controls', async () => {
    renderSettings(true)
    expect(await screen.findByRole('textbox', { name: 'Full name' })).toHaveValue(
      testUser.full_name,
    )
    expect(screen.getByRole('textbox', { name: 'Full name' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Save changes' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Cancel' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Change password' })).toBeDisabled()
    expect(screen.queryByLabelText('Old password')).not.toBeInTheDocument()
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('requires a stored access token before making a settings request', async () => {
    authStorage.clear()
    renderSettings()
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Sign in to view your account settings.',
    )
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('reveals password fields on demand and clears them when canceling or toggling closed', async () => {
    const user = userEvent.setup()
    renderSettings()
    const name = await screen.findByRole('textbox', { name: 'Full name' })
    await user.clear(name)
    await user.type(name, 'Unsaved Name')
    const toggle = screen.getByRole('button', { name: 'Change password' })
    await user.click(toggle)
    expect(toggle).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByLabelText('Old password')).toHaveFocus()
    await user.type(screen.getByLabelText('Old password'), 'OldPassword123!')
    await user.type(screen.getByLabelText('New password'), 'NewPassword123!')
    const form = screen.getByRole('form', { name: 'Change password' })
    await user.click(within(form).getByRole('button', { name: 'Cancel' }))
    expect(screen.queryByLabelText('Old password')).not.toBeInTheDocument()
    expect(name).toHaveValue('Unsaved Name')
    await user.click(toggle)
    expect(screen.getByLabelText('Old password')).toHaveValue('')
    expect(screen.getByLabelText('New password')).toHaveValue('')
    await user.click(toggle)
    expect(screen.queryByRole('form', { name: 'Change password' })).not.toBeInTheDocument()
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })

  it('requires an old password and a valid new password before submitting', async () => {
    const user = userEvent.setup()
    renderSettings()
    await user.click(await screen.findByRole('button', { name: 'Change password' }))
    const form = screen.getByRole('form', { name: 'Change password' })
    fireEvent.submit(form)
    expect(screen.getByRole('alert')).toHaveTextContent('Enter your old password.')
    await user.type(screen.getByLabelText('Old password'), 'OldPassword123!')
    await user.type(screen.getByLabelText('New password'), 'short')
    fireEvent.submit(form)
    expect(screen.getByRole('alert')).toHaveTextContent('between 8 and 128 characters')
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })

  it('can save the profile while the empty password form is open', async () => {
    const user = userEvent.setup()
    fetchMock
      .mockResolvedValueOnce(jsonResponse(settings))
      .mockResolvedValueOnce(jsonResponse({ ...testUser, full_name: 'Updated Analyst' }))
    renderSettings()
    const name = await screen.findByRole('textbox', { name: 'Full name' })
    await user.clear(name)
    await user.type(name, 'Updated Analyst')
    await user.click(screen.getByRole('button', { name: 'Change password' }))
    await user.click(screen.getByRole('button', { name: 'Save changes' }))
    expect(await screen.findByText('Account settings saved.')).toBeVisible()
    expect(JSON.parse(String(fetchMock.mock.calls[1][1]?.body))).toEqual({
      full_name: 'Updated Analyst',
    })
    expect(screen.getByLabelText('Old password')).toHaveValue('')
  })

  it('keeps the password form open after an incorrect old password and supports retrying', async () => {
    const user = userEvent.setup()
    fetchMock
      .mockResolvedValueOnce(jsonResponse(settings))
      .mockResolvedValueOnce(jsonResponse({ detail: 'Old password is incorrect' }, 400))
      .mockResolvedValueOnce(jsonResponse(testUser))
    renderSettings()
    await user.click(await screen.findByRole('button', { name: 'Change password' }))
    await user.type(screen.getByLabelText('Old password'), 'WrongPassword123!')
    await user.type(screen.getByLabelText('New password'), 'NewPassword123!')
    await user.type(screen.getByLabelText('Confirm new password'), 'NewPassword123!')
    await user.click(screen.getByRole('button', { name: 'Update password' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Old password is incorrect')
    expect(screen.getByLabelText('New password')).toHaveValue('NewPassword123!')
    expect(screen.getByRole('button', { name: 'Update password' })).toBeEnabled()
    await user.clear(screen.getByLabelText('Old password'))
    await user.type(screen.getByLabelText('Old password'), 'CorrectPassword123!')
    await user.click(screen.getByRole('button', { name: 'Update password' }))
    expect(await screen.findByText('Password changed successfully.')).toBeVisible()
    expect(JSON.parse(String(fetchMock.mock.calls[2][1]?.body))).toEqual({
      old_password: 'CorrectPassword123!',
      password: 'NewPassword123!',
    })
  })

  it('blocks duplicate password changes and editing while the password request is pending', async () => {
    const user = userEvent.setup()
    let respond: (response: Response) => void = () => {}
    fetchMock.mockResolvedValueOnce(jsonResponse(settings)).mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          respond = resolve
        }),
    )
    renderSettings()
    await user.click(await screen.findByRole('button', { name: 'Change password' }))
    await user.type(screen.getByLabelText('Old password'), 'OldPassword123!')
    await user.type(screen.getByLabelText('New password'), 'NewPassword123!')
    await user.type(screen.getByLabelText('Confirm new password'), 'NewPassword123!')
    await user.click(screen.getByRole('button', { name: 'Update password' }))
    expect(screen.getByRole('button', { name: 'Updating password…' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Change password' })).toBeDisabled()
    expect(screen.getByLabelText('Old password')).toBeDisabled()
    fireEvent.submit(screen.getByRole('form', { name: 'Change password' }))
    expect(fetchMock).toHaveBeenCalledTimes(2)
    respond(jsonResponse(testUser))
    expect(await screen.findByText('Password changed successfully.')).toBeVisible()
  })
})

import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { appRoutes } from '../../../app/routes'
import { jsonResponse, testToken, testUser } from '../../../test/fixtures'
import { AuthProvider } from '../context/AuthProvider'
import { authStorage } from '../services/authStorage'

function renderApp(path = '/login') {
  const router = createMemoryRouter(appRoutes, { initialEntries: [path] })
  return render(
    <AuthProvider>
      <RouterProvider router={router} />
    </AuthProvider>,
  )
}

describe('login experience', () => {
  const fetchMock = vi.fn<typeof fetch>()

  beforeEach(() => {
    fetchMock.mockReset()
    vi.stubGlobal('fetch', fetchMock)
  })

  it('redirects an anonymous visitor to the login page', async () => {
    renderApp('/')
    expect(await screen.findByRole('heading', { name: 'Welcome back' })).toBeVisible()
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('requires email and password before contacting the server', async () => {
    const user = userEvent.setup()
    renderApp()
    await user.click(await screen.findByRole('button', { name: 'Sign in' }))
    expect(screen.getByLabelText('Email address')).toBeInvalid()
    expect(screen.getByLabelText('Password')).toBeInvalid()
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('can show and hide the password without submitting the form', async () => {
    const user = userEvent.setup()
    renderApp()
    const password = await screen.findByLabelText('Password')
    await user.type(password, 'MyPassword123!')
    expect(password).toHaveAttribute('type', 'password')
    await user.click(screen.getByRole('button', { name: 'Show password' }))
    expect(password).toHaveAttribute('type', 'text')
    await user.click(screen.getByRole('button', { name: 'Hide password' }))
    expect(password).toHaveValue('MyPassword123!')
    expect(password).toHaveAttribute('type', 'password')
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('signs in, shows the backend profile, and signs out', async () => {
    const user = userEvent.setup()
    fetchMock
      .mockResolvedValueOnce(jsonResponse(testToken))
      .mockResolvedValueOnce(jsonResponse(testUser))
    renderApp()
    await user.type(await screen.findByLabelText('Email address'), testUser.email)
    await user.type(screen.getByLabelText('Password'), 'MyPassword123!')
    await user.click(screen.getByRole('button', { name: 'Sign in' }))
    expect(
      await screen.findByRole('heading', { name: `Welcome, ${testUser.full_name}.` }),
    ).toBeVisible()
    expect(screen.getByText(testUser.email)).toBeVisible()
    expect(authStorage.read()).not.toBeNull()
    await user.click(screen.getByRole('button', { name: 'Sign out' }))
    expect(await screen.findByRole('heading', { name: 'Welcome back' })).toBeVisible()
    expect(authStorage.read()).toBeNull()
  })

  it.each([
    [401, 'Incorrect email or password'],
    [403, 'Your account is inactive'],
  ])('shows the backend rejection and allows retry (%s)', async (status, detail) => {
    const user = userEvent.setup()
    fetchMock.mockResolvedValueOnce(jsonResponse({ detail }, status))
    renderApp()
    await user.type(await screen.findByLabelText('Email address'), testUser.email)
    await user.type(screen.getByLabelText('Password'), 'MyPassword123!')
    await user.click(screen.getByRole('button', { name: 'Sign in' }))
    expect(await screen.findByRole('alert')).toHaveTextContent(detail)
    expect(screen.getByRole('button', { name: 'Sign in' })).toBeEnabled()
    expect(authStorage.read()).toBeNull()
  })

  it('disables duplicate submissions while waiting for the server', async () => {
    const user = userEvent.setup()
    let respond: (response: Response) => void = () => {}
    fetchMock
      .mockImplementationOnce(
        () =>
          new Promise<Response>((resolve) => {
            respond = resolve
          }),
      )
      .mockResolvedValueOnce(jsonResponse(testUser))
    renderApp()
    await user.type(await screen.findByLabelText('Email address'), testUser.email)
    await user.type(screen.getByLabelText('Password'), 'MyPassword123!')
    await user.click(screen.getByRole('button', { name: 'Sign in' }))
    const pendingButton = screen.getByRole('button', { name: 'Signing in…' })
    expect(pendingButton).toBeDisabled()
    expect(screen.getByLabelText('Email address')).toBeDisabled()
    await user.click(pendingButton)
    expect(fetchMock).toHaveBeenCalledTimes(1)
    respond(jsonResponse(testToken))
    expect(await screen.findByRole('button', { name: 'Sign out' })).toBeVisible()
  })

  it('revalidates an existing session instead of showing the sign-in form', async () => {
    authStorage.save({ accessToken: testToken.access_token, expiresAt: Date.now() + 60000 })
    fetchMock.mockResolvedValueOnce(jsonResponse(testUser))
    renderApp()
    expect(
      await screen.findByRole('heading', { name: `Welcome, ${testUser.full_name}.` }),
    ).toBeVisible()
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })

  it('opens useful administrator contact guidance', async () => {
    const user = userEvent.setup()
    renderApp()
    await user.click(await screen.findByRole('button', { name: 'Contact your administrator' }))
    expect(screen.getByRole('dialog', { name: 'A little help signing in' })).toBeVisible()
    await user.click(screen.getByRole('button', { name: 'Got it' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
  })
})

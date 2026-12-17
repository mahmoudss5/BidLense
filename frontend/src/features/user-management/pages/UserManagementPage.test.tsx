import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { AuthContext } from '../../auth/context/AuthContext'
import { authStorage } from '../../auth/services/authStorage'
import { jsonResponse, testToken, testUser } from '../../../test/fixtures'
import { sampleUserStats, sampleUsers } from '../data/sampleUsers'
import { UserManagementPage } from './UserManagementPage'

const fetchMock = vi.fn<typeof fetch>()

function renderPage() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: Infinity } },
  })
  const admin = { ...testUser, id: 1, role: 'admin' as const }
  const authentication = {
    user: admin,
    session: { user: admin, expiresAt: Date.now() + 60000 },
    isInitializing: false,
    initializationError: null,
    signIn: vi.fn(async () => {}),
    signOut: vi.fn(),
  }
  return render(
    <QueryClientProvider client={client}>
      <AuthContext.Provider value={authentication}>
        <UserManagementPage />
      </AuthContext.Provider>
    </QueryClientProvider>,
  )
}

function requests(method: string, pathname: string) {
  return fetchMock.mock.calls
    .map(([input, init]) => ({ url: new URL(String(input), 'http://localhost'), init }))
    .filter(
      ({ url, init }) => (init?.method ?? 'GET') === method && url.pathname === pathname,
    )
}

describe('user management page', () => {
  beforeEach(() => {
    fetchMock.mockReset().mockImplementation(async (input, init) => {
      const { pathname } = new URL(String(input), 'http://localhost')
      const method = init?.method ?? 'GET'
      if (pathname === '/api/v1/admin/dashboard') return jsonResponse(sampleUserStats)
      if (pathname === '/api/v1/admin/users' && method === 'GET') return jsonResponse(sampleUsers)
      if (pathname === '/api/v1/admin/users' && method === 'POST') {
        return jsonResponse({ ...sampleUsers[1], id: 99 }, 201)
      }
      if (method === 'DELETE') return new Response(null, { status: 204 })
      if (method === 'PATCH') return jsonResponse(sampleUsers[1])
      return jsonResponse({}, 404)
    })
    vi.stubGlobal('fetch', fetchMock)
    authStorage.save({ accessToken: testToken.access_token, expiresAt: Date.now() + 60000 })
  })

  it('loads users and statistics with the bearer token and shows who added each user', async () => {
    renderPage()
    expect(await screen.findByText('Mariam Ashraf')).toBeVisible()
    const [list] = requests('GET', '/api/v1/admin/users')
    expect(Object.fromEntries(list.url.searchParams)).toEqual({ skip: '0', limit: '10' })
    expect(new Headers(list.init?.headers).get('Authorization')).toBe(
      `Bearer ${testToken.access_token}`,
    )
    expect(await screen.findByText('Total users')).toBeVisible()
    expect(within(screen.getByLabelText('User statistics')).getByText('5')).toBeVisible()
    const row = screen.getByText('Youssef Nabil').closest('tr')!
    expect(within(row).getByText('Sara Ahmed')).toBeVisible()
    const adminRow = screen.getByText('admin@example.com').closest('tr')!
    expect(within(adminRow).getByText('—')).toBeVisible()
  })

  it('maps the filters to query params only after Apply', async () => {
    const user = userEvent.setup()
    renderPage()
    await screen.findByText('Mariam Ashraf')
    await user.type(screen.getByLabelText('Search users by name or email'), '  mariam ')
    await user.selectOptions(screen.getByLabelText('Filter by role'), 'user')
    await user.selectOptions(screen.getByLabelText('Filter by status'), 'inactive')
    await user.type(screen.getByLabelText('Filter by the user who added them'), 'System')
    expect(requests('GET', '/api/v1/admin/users')).toHaveLength(1)
    await user.click(screen.getByRole('button', { name: 'Apply filters' }))
    await waitFor(() => expect(requests('GET', '/api/v1/admin/users')).toHaveLength(2))
    expect(Object.fromEntries(requests('GET', '/api/v1/admin/users')[1].url.searchParams)).toEqual({
      skip: '0',
      limit: '10',
      search: 'mariam',
      role: 'user',
      is_active: 'false',
      added_by: 'System',
    })
  })

  it('deactivates a user with a minimal PATCH and refreshes the table and counters', async () => {
    const user = userEvent.setup()
    renderPage()
    await screen.findByText('Mariam Ashraf')
    await user.click(screen.getByRole('button', { name: 'Deactivate Mariam Ashraf' }))
    await waitFor(() => expect(requests('PATCH', '/api/v1/admin/users/2')).toHaveLength(1))
    expect(JSON.parse(String(requests('PATCH', '/api/v1/admin/users/2')[0].init?.body))).toEqual({
      is_active: false,
    })
    await waitFor(() => expect(requests('GET', '/api/v1/admin/users')).toHaveLength(2))
    await waitFor(() => expect(requests('GET', '/api/v1/admin/dashboard')).toHaveLength(2))
  })

  it('shows the API error when a status change is rejected and lets you dismiss it', async () => {
    const user = userEvent.setup()
    renderPage()
    await screen.findByText('Mariam Ashraf')
    fetchMock.mockImplementationOnce(async () =>
      jsonResponse({ detail: 'You cannot remove or deactivate the last active admin' }, 400),
    )
    await user.click(screen.getByRole('button', { name: 'Deactivate Sara Ahmed' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('last active admin')
    await user.click(screen.getByRole('button', { name: 'Dismiss error' }))
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('does not allow changing or deleting your own account', async () => {
    renderPage()
    await screen.findByText('Mariam Ashraf')
    expect(screen.getByRole('button', { name: 'Deactivate System Admin' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Delete System Admin' })).toBeDisabled()
  })

  it('creates a user and closes the dialog', async () => {
    const user = userEvent.setup()
    renderPage()
    await screen.findByText('Mariam Ashraf')
    await user.click(screen.getByRole('button', { name: 'Add user' }))
    const dialog = screen.getByRole('dialog', { name: 'Add user' })
    await user.type(within(dialog).getByLabelText('Full name'), ' New Person ')
    await user.type(within(dialog).getByLabelText('Email address'), 'NEW@Example.com')
    await user.type(within(dialog).getByLabelText('Password'), 'StrongPassword123!')
    await user.selectOptions(within(dialog).getByLabelText('Role'), 'admin')
    await user.click(within(dialog).getByRole('button', { name: 'Create user' }))
    await waitFor(() => expect(requests('POST', '/api/v1/admin/users')).toHaveLength(1))
    expect(JSON.parse(String(requests('POST', '/api/v1/admin/users')[0].init?.body))).toEqual({
      full_name: 'New Person',
      email: 'new@example.com',
      password: 'StrongPassword123!',
      role: 'admin',
      is_active: true,
    })
    await waitFor(() => expect(screen.queryByRole('dialog', { name: 'Add user' })).toBeNull())
  })

  it('keeps the dialog open and shows the server message when creating fails', async () => {
    const user = userEvent.setup()
    renderPage()
    await screen.findByText('Mariam Ashraf')
    await user.click(screen.getByRole('button', { name: 'Add user' }))
    const dialog = screen.getByRole('dialog', { name: 'Add user' })
    await user.type(within(dialog).getByLabelText('Full name'), 'Dup User')
    await user.type(within(dialog).getByLabelText('Email address'), 'mariam@example.com')
    await user.type(within(dialog).getByLabelText('Password'), 'StrongPassword123!')
    fetchMock.mockImplementationOnce(async () =>
      jsonResponse({ detail: 'Email is already registered' }, 409),
    )
    await user.click(within(dialog).getByRole('button', { name: 'Create user' }))
    expect(await within(dialog).findByRole('alert')).toHaveTextContent('Email is already registered')
    expect(screen.getByRole('dialog', { name: 'Add user' })).toBeVisible()
  })

  it('only sends changed fields when editing and skips the request when nothing changed', async () => {
    const user = userEvent.setup()
    renderPage()
    await screen.findByText('Mariam Ashraf')
    await user.click(screen.getByRole('button', { name: 'Edit Mariam Ashraf' }))
    let dialog = screen.getByRole('dialog', { name: 'Edit user' })
    await user.click(within(dialog).getByRole('button', { name: 'Save changes' }))
    await waitFor(() => expect(screen.queryByRole('dialog', { name: 'Edit user' })).toBeNull())
    expect(requests('PATCH', '/api/v1/admin/users/2')).toHaveLength(0)

    await user.click(screen.getByRole('button', { name: 'Edit Mariam Ashraf' }))
    dialog = screen.getByRole('dialog', { name: 'Edit user' })
    const name = within(dialog).getByLabelText('Full name')
    await user.clear(name)
    await user.type(name, 'Mariam A.')
    await user.click(within(dialog).getByRole('button', { name: 'Save changes' }))
    await waitFor(() => expect(requests('PATCH', '/api/v1/admin/users/2')).toHaveLength(1))
    expect(JSON.parse(String(requests('PATCH', '/api/v1/admin/users/2')[0].init?.body))).toEqual({
      full_name: 'Mariam A.',
    })
  })

  it('deletes a user after confirmation, handling the empty 204 response', async () => {
    const user = userEvent.setup()
    renderPage()
    await screen.findByText('Omar Hassan')
    await user.click(screen.getByRole('button', { name: 'Delete Omar Hassan' }))
    const dialog = screen.getByRole('dialog', { name: 'Delete user' })
    expect(requests('DELETE', '/api/v1/admin/users/3')).toHaveLength(0)
    await user.click(within(dialog).getByRole('button', { name: 'Delete user' }))
    await waitFor(() => expect(requests('DELETE', '/api/v1/admin/users/3')).toHaveLength(1))
    await waitFor(() => expect(screen.queryByRole('dialog', { name: 'Delete user' })).toBeNull())
    await waitFor(() => expect(requests('GET', '/api/v1/admin/users')).toHaveLength(2))
  })
})

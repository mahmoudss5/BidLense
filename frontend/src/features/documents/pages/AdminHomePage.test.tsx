import 'fake-indexeddb/auto'
import { IDBFactory } from 'fake-indexeddb'
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { appRoutes } from '../../../app/routes'
import { AppProviders } from '../../../app/AppProviders'
import { authStorage } from '../../auth/services/authStorage'
import { sampleAuditLogs } from '../../audit-log/data/sampleAuditLogs'
import { jsonResponse, testToken, testUser } from '../../../test/fixtures'

function renderAdmin(path = '/admin') {
  const router = createMemoryRouter(appRoutes, { initialEntries: [path] })
  return render(
    <AppProviders>
      <RouterProvider router={router} />
    </AppProviders>,
  )
}

describe('admin home page', () => {
  const fetchMock = vi.fn<typeof fetch>()

  beforeEach(() => {
    vi.stubGlobal('indexedDB', new IDBFactory())
    fetchMock
      .mockReset()
      .mockImplementation(async (url) =>
        jsonResponse(
          String(url).startsWith('/api/v1/audit/')
            ? sampleAuditLogs
            : { ...testUser, role: 'admin' },
        ),
      )
    vi.stubGlobal('fetch', fetchMock)
    authStorage.save({ accessToken: testToken.access_token, expiresAt: Date.now() + 60000 })
  })

  it('routes an administrator to the designed home page and labels the demo', async () => {
    renderAdmin('/')
    expect(await screen.findByRole('heading', { name: 'Tender documents' })).toBeVisible()
    expect(await screen.findByText('Showing 1–5 of 8 documents')).toBeVisible()
    expect(within(screen.getByRole('main')).getByText('Frontend preview')).toBeVisible()
    expect(screen.getByRole('button', { name: 'Upload document' })).toBeDisabled()
    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(fetchMock.mock.calls[0][0]).toBe('/api/v1/users/me')
  })

  it('keeps regular users out of the admin page', async () => {
    fetchMock.mockResolvedValue(jsonResponse(testUser))
    renderAdmin()
    expect(
      await screen.findByRole('heading', { name: `Welcome, ${testUser.full_name}.` }),
    ).toBeVisible()
    expect(screen.queryByRole('heading', { name: 'Tender documents' })).not.toBeInTheDocument()
  })

  it('opens account settings from Your account in the account menu', async () => {
    const user = userEvent.setup()
    fetchMock.mockImplementation(async (url) =>
      jsonResponse(
        url === '/api/v1/users/settings'
          ? {
              ...testUser,
              role: 'admin',
              status: 'Active',
              member_since: testUser.created_at,
              added_by: null,
            }
          : { ...testUser, role: 'admin' },
      ),
    )
    renderAdmin()
    await user.click(await screen.findByLabelText('Account menu'))
    await user.click(screen.getByRole('link', { name: 'Your account' }))
    expect(await screen.findByRole('heading', { name: 'Account settings' })).toBeVisible()
    expect(await screen.findByRole('textbox', { name: 'Full name' })).toHaveValue(
      testUser.full_name,
    )
    expect(screen.getByRole('link', { name: 'Account settings' })).toHaveAttribute(
      'aria-current',
      'page',
    )
    expect(fetchMock.mock.calls.map(([url]) => url)).toContain('/api/v1/users/settings')
  })

  it('filters by review status, document type, and search', async () => {
    const user = userEvent.setup()
    renderAdmin()
    await screen.findByText('Showing 1–5 of 8 documents')
    await user.click(screen.getByRole('button', { name: /Needs review/ }))
    expect(await screen.findByText('Showing 1–2 of 2 documents')).toBeVisible()
    await user.selectOptions(screen.getByLabelText('Filter by document type'), 'priced_offer')
    expect(await screen.findByText('Showing 1–1 of 1 documents')).toBeVisible()
    expect(screen.getByRole('button', { name: 'Supplier commercial offer.pdf' })).toBeVisible()
    await user.type(screen.getByRole('searchbox', { name: 'Search document library' }), 'missing')
    expect(await screen.findByRole('heading', { name: 'No matching documents' })).toBeVisible()
    await user.click(screen.getByRole('button', { name: 'Clear filters' }))
    expect(await screen.findByText('Showing 1–5 of 8 documents')).toBeVisible()
  })

  it('opens the audit log from administration and loads activity through the service', async () => {
    const user = userEvent.setup()
    renderAdmin()
    await user.click(await screen.findByRole('link', { name: 'Audit log' }))
    expect(await screen.findByRole('heading', { name: 'Audit log' })).toBeVisible()
    expect(screen.getByRole('link', { name: 'Audit log' })).toHaveAttribute('aria-current', 'page')
    expect(await screen.findByText('Showing 1–8 events')).toBeVisible()
    expect(screen.queryByLabelText('Search workspace documents')).not.toBeInTheDocument()
    expect(fetchMock).toHaveBeenCalledTimes(2)
    expect(fetchMock.mock.calls[1][0]).toBe('/api/v1/audit/?skip=0&limit=10')
  })

  it('keeps regular users out of the audit log preview', async () => {
    fetchMock.mockResolvedValue(jsonResponse(testUser))
    renderAdmin('/admin/audit-log')
    expect(
      await screen.findByRole('heading', { name: `Welcome, ${testUser.full_name}.` }),
    ).toBeVisible()
    expect(screen.queryByRole('heading', { name: 'Audit log' })).not.toBeInTheDocument()
  })

  it('collapses and restores the desktop sidebar and gives its space back to the content', async () => {
    const user = userEvent.setup()
    renderAdmin('/admin/audit-log')
    await screen.findByRole('heading', { name: 'Audit log' })
    const wrapper = screen.getByRole('main').parentElement!
    const collapse = screen.getByRole('button', { name: 'Collapse sidebar' })
    expect(collapse).toHaveAttribute('aria-expanded', 'true')
    expect(wrapper).toHaveClass('lg:pl-64')
    await user.click(collapse)
    expect(screen.queryByRole('complementary', { name: 'Admin sidebar' })).not.toBeInTheDocument()
    expect(wrapper).not.toHaveClass('lg:pl-64')
    const expand = screen.getByRole('button', { name: 'Expand sidebar' })
    expect(expand).toHaveAttribute('aria-expanded', 'false')
    await user.click(expand)
    expect(screen.getByRole('complementary', { name: 'Admin sidebar' })).toBeVisible()
    expect(wrapper).toHaveClass('lg:pl-64')
  })

  it('closes the mobile drawer when navigating to the audit log', async () => {
    const user = userEvent.setup()
    renderAdmin()
    await user.click(await screen.findByRole('button', { name: 'Open navigation' }))
    const drawer = screen.getByRole('dialog', { name: 'Navigation menu' })
    await user.click(within(drawer).getByRole('link', { name: 'Audit log' }))
    expect(await screen.findByRole('heading', { name: 'Audit log' })).toBeVisible()
    expect(screen.queryByRole('dialog', { name: 'Navigation menu' })).not.toBeInTheDocument()
  })

  it('paginates and clears selection when moving to another page', async () => {
    const user = userEvent.setup()
    renderAdmin()
    await screen.findByText('Showing 1–5 of 8 documents')
    await user.click(screen.getByRole('checkbox', { name: 'Select all documents on this page' }))
    expect(screen.getByRole('button', { name: 'Export selected (5)' })).toBeVisible()
    await user.click(screen.getByRole('button', { name: 'Next' }))
    expect(await screen.findByText('Showing 6–8 of 8 documents')).toBeVisible()
    expect(screen.getByRole('button', { name: 'Export list' })).toBeVisible()
    expect(screen.getByRole('button', { name: 'Next' })).toBeDisabled()
  })

  it('shows truthful sample details with no fabricated download', async () => {
    const user = userEvent.setup()
    renderAdmin()
    await user.click(await screen.findByRole('button', { name: 'View Station supply tender.pdf' }))
    expect(screen.getByRole('dialog', { name: 'Document details' })).toBeVisible()
    expect(screen.getByText('No original document is attached.', { exact: false })).toBeVisible()
    expect(screen.getByRole('button', { name: 'Download original' })).toBeDisabled()
  })

  it('adds a selected file to the browser library without sending it to a server', async () => {
    const user = userEvent.setup()
    renderAdmin()
    await screen.findByText('Showing 1–5 of 8 documents')
    await user.upload(
      screen.getByLabelText('Choose documents'),
      new File(['%PDF-1.7 local'], 'My tender.pdf', { type: 'application/pdf' }),
    )
    await user.click(screen.getByRole('button', { name: 'Upload document' }))
    expect(await screen.findByText('1 document added to this browser.')).toBeVisible()
    expect(await screen.findByText('Showing 1–5 of 9 documents')).toBeVisible()
    await user.type(screen.getByRole('searchbox', { name: 'Search document library' }), 'My tender')
    await user.click(await screen.findByRole('button', { name: 'View My tender.pdf' }))
    expect(screen.getByText('This browser', { exact: true })).toBeVisible()
    expect(screen.getByRole('button', { name: 'Download original' })).toBeEnabled()
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })

  it('rejects invalid dropped files and permits removing a selected file', async () => {
    const user = userEvent.setup()
    renderAdmin()
    await screen.findByRole('heading', { name: 'Add documents' })
    fireEvent.drop(screen.getByRole('region', { name: 'Document file drop zone' }), {
      dataTransfer: { files: [new File(['text'], 'notes.txt')] },
    })
    expect(await screen.findByRole('alert')).toHaveTextContent('only PDF, DOC, and DOCX')
    await user.upload(
      screen.getByLabelText('Choose documents'),
      new File(['pdf'], 'Remove me.pdf', { type: 'application/pdf' }),
    )
    await user.click(screen.getByRole('button', { name: 'Remove Remove me.pdf' }))
    expect(screen.getByRole('button', { name: 'Upload document' })).toBeDisabled()
  })

  it('opens guidelines and explains browser-local behavior', async () => {
    const user = userEvent.setup()
    renderAdmin()
    await user.click(await screen.findByRole('button', { name: 'Upload guidelines' }))
    expect(screen.getByRole('dialog', { name: 'Upload guidelines' })).toBeVisible()
    expect(screen.getByText('Your files stay in this browser', { exact: false })).toBeVisible()
    await user.click(screen.getByRole('button', { name: 'Got it' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
  })
})

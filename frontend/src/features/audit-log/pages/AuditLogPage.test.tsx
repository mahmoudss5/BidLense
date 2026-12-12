import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ComponentProps } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { AuthContext } from '../../auth/context/AuthContext'
import { authStorage } from '../../auth/services/authStorage'
import { jsonResponse, testToken, testUser } from '../../../test/fixtures'
import { sampleAuditLogs } from '../data/sampleAuditLogs'
import { AuditLogPage } from './AuditLogPage'

const entries = Array.from({ length: 10 }, (_, index) => ({
  ...sampleAuditLogs[0],
  id: 200 + index,
}))
const fetchMock = vi.fn<typeof fetch>()

function renderPage(props: ComponentProps<typeof AuditLogPage> = {}) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: Infinity } },
  })
  const admin = { ...testUser, role: 'admin' as const }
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
        <AuditLogPage {...props} />
      </AuthContext.Provider>
    </QueryClientProvider>,
  )
}

function lastRequest() {
  return new URL(String(fetchMock.mock.calls.at(-1)![0]), 'http://localhost')
}

describe('audit log filter application', () => {
  beforeEach(() => {
    fetchMock.mockReset().mockImplementation(async () => jsonResponse(entries))
    vi.stubGlobal('fetch', fetchMock)
    authStorage.save({ accessToken: testToken.access_token, expiresAt: Date.now() + 60000 })
  })

  it('waits for Apply before sending normalized filters and displays the returned records', async () => {
    const user = userEvent.setup()
    fetchMock
      .mockResolvedValueOnce(jsonResponse(entries))
      .mockResolvedValueOnce(
        jsonResponse([{ ...entries[0], full_name: 'Filtered Administrator', result: 'failure' }]),
      )
    renderPage()
    await screen.findByRole('button', { name: 'Show details for event 200' })
    await user.type(screen.getByRole('searchbox'), ' ADMIN@EXAMPLE.COM ')
    await user.selectOptions(screen.getByLabelText('Filter by action'), 'login')
    await user.selectOptions(screen.getByLabelText('Filter by result'), 'failure')
    expect(fetchMock).toHaveBeenCalledTimes(1)
    await user.click(screen.getByRole('button', { name: 'Apply filters' }))
    expect(await screen.findByText('Filtered Administrator')).toBeVisible()
    expect(fetchMock).toHaveBeenCalledTimes(2)
    expect(lastRequest().pathname).toBe('/api/v1/audit/')
    expect(Object.fromEntries(lastRequest().searchParams)).toEqual({
      skip: '0',
      limit: '10',
      username: 'admin@example.com',
      action: 'login',
      result: 'failure',
    })
    expect(new Headers(fetchMock.mock.calls[1][1]?.headers).get('Authorization')).toBe(
      `Bearer ${testToken.access_token}`,
    )
    expect(screen.getByText('1 event on this page')).toBeVisible()
    expect(screen.getByText('Showing 1–1 events')).toBeVisible()
    expect(screen.queryByText('Sample data')).not.toBeInTheDocument()
    expect(screen.getByLabelText('Date range')).toBeEnabled()
  })

  it('keeps draft filters out of pagination, resets the offset on Apply, and clears applied filters', async () => {
    const user = userEvent.setup()
    renderPage()
    await screen.findByRole('button', { name: 'Show details for event 200' })
    await user.selectOptions(screen.getByLabelText('Filter by action'), 'login')
    await user.click(screen.getByRole('button', { name: 'Next' }))
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2))
    expect(lastRequest().searchParams.get('skip')).toBe('10')
    expect(lastRequest().searchParams.has('action')).toBe(false)
    await waitFor(() => expect(screen.getByRole('button', { name: 'Apply filters' })).toBeEnabled())
    await user.click(screen.getByRole('button', { name: 'Apply filters' }))
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(3))
    expect(lastRequest().searchParams.get('skip')).toBe('0')
    expect(lastRequest().searchParams.get('action')).toBe('login')
    await waitFor(() => expect(screen.getByLabelText('Rows per page')).toBeEnabled())
    await user.selectOptions(screen.getByLabelText('Rows per page'), '25')
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(4))
    expect(lastRequest().searchParams.get('limit')).toBe('25')
    expect(lastRequest().searchParams.get('action')).toBe('login')
    await waitFor(() => expect(screen.getByRole('button', { name: 'Apply filters' })).toBeEnabled())
    await user.selectOptions(screen.getByLabelText('Filter by action'), '')
    expect(fetchMock).toHaveBeenCalledTimes(4)
    await user.click(screen.getByRole('button', { name: 'Apply filters' }))
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(5))
    expect(lastRequest().searchParams.has('action')).toBe(false)
    expect(lastRequest().searchParams.get('skip')).toBe('0')
    expect(lastRequest().searchParams.get('limit')).toBe('25')
  })

  it('supports Enter and blocks submissions while the request is pending', async () => {
    const user = userEvent.setup()
    let respond: (response: Response) => void = () => {}
    fetchMock.mockResolvedValueOnce(jsonResponse(entries)).mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          respond = resolve
        }),
    )
    renderPage()
    await screen.findByRole('button', { name: 'Show details for event 200' })
    await user.type(screen.getByRole('searchbox'), 'admin@example.com')
    await user.keyboard('{Enter}')
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2))
    expect(lastRequest().searchParams.get('username')).toBe('admin@example.com')
    expect(screen.getByRole('button', { name: 'Apply filters' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Reset filters' })).toBeDisabled()
    expect(screen.getByRole('searchbox')).toBeDisabled()
    fireEvent.submit(screen.getByRole('form', { name: 'Audit log filters' }))
    expect(fetchMock).toHaveBeenCalledTimes(2)
    respond(jsonResponse([]))
    expect(await screen.findByRole('heading', { name: 'No audit events' })).toBeVisible()
    expect(screen.getByText('0 events on this page')).toBeVisible()
    expect(screen.getByRole('button', { name: 'Apply filters' })).toBeEnabled()
    await user.click(screen.getByRole('button', { name: 'Clear filters' }))
    expect(await screen.findByRole('button', { name: 'Show details for event 200' })).toBeVisible()
    expect(screen.getByRole('searchbox')).toHaveValue('')
  })

  it('restores draft and applied filters, returns to the first page, and preserves the row limit', async () => {
    const user = userEvent.setup()
    const largerPage = Array.from({ length: 25 }, (_, index) => ({
      ...entries[0],
      id: 200 + index,
    }))
    fetchMock.mockImplementation(async () => jsonResponse(largerPage))
    fetchMock.mockResolvedValueOnce(jsonResponse(entries))
    renderPage()
    await screen.findByRole('button', { name: 'Show details for event 200' })
    await user.selectOptions(screen.getByLabelText('Rows per page'), '25')
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2))
    await waitFor(() => expect(screen.getByRole('button', { name: 'Apply filters' })).toBeEnabled())
    await user.type(screen.getByRole('searchbox'), 'admin@example.com')
    await user.selectOptions(screen.getByLabelText('Filter by action'), 'login')
    await user.selectOptions(screen.getByLabelText('Filter by result'), 'failure')
    await user.selectOptions(screen.getByLabelText('Date range'), 'today')
    await user.click(screen.getByRole('button', { name: 'Apply filters' }))
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(3))
    await waitFor(() => expect(screen.getByRole('button', { name: 'Next' })).toBeEnabled())
    await user.click(screen.getByRole('button', { name: 'Next' }))
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(4))
    expect(lastRequest().searchParams.get('skip')).toBe('25')
    await waitFor(() => expect(screen.getByRole('button', { name: 'Reset filters' })).toBeEnabled())
    await user.selectOptions(screen.getByLabelText('Filter by action'), 'delete_user')
    await user.click(screen.getByRole('button', { name: 'Reset filters' }))
    expect(screen.getByRole('searchbox')).toHaveValue('')
    expect(screen.getByLabelText('Filter by action')).toHaveValue('')
    expect(screen.getByLabelText('Filter by result')).toHaveValue('')
    expect(screen.getByLabelText('Date range')).toHaveValue('all')
    expect(screen.getByLabelText('Rows per page')).toHaveValue('25')
    expect(await screen.findByText('Showing 1–25 events')).toBeVisible()
    expect(screen.getByRole('button', { name: 'Previous' })).toBeDisabled()
    expect(fetchMock).toHaveBeenCalledTimes(4)
    await user.click(screen.getByRole('button', { name: 'Refresh' }))
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(5))
    expect(Object.fromEntries(lastRequest().searchParams)).toEqual({ skip: '0', limit: '25' })
  })

  it('applies a local calendar range only on submit and preserves it when changing pages', async () => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date(2026, 11, 12, 14, 30))
    authStorage.save({ accessToken: testToken.access_token, expiresAt: Date.now() + 60000 })
    const user = userEvent.setup()
    renderPage()
    await screen.findByRole('button', { name: 'Show details for event 200' })
    await user.selectOptions(screen.getByLabelText('Date range'), 'last_7_days')
    expect(fetchMock).toHaveBeenCalledTimes(1)
    await user.click(screen.getByRole('button', { name: 'Apply filters' }))
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2))
    expect(lastRequest().searchParams.get('date_from')).toBe(new Date(2026, 11, 6).toISOString())
    expect(lastRequest().searchParams.get('date_to')).toBe(new Date(2026, 11, 13).toISOString())
    await waitFor(() => expect(screen.getByRole('button', { name: 'Next' })).toBeEnabled())
    await user.click(screen.getByRole('button', { name: 'Next' }))
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(3))
    expect(lastRequest().searchParams.get('skip')).toBe('10')
    expect(lastRequest().searchParams.get('date_from')).toBe(new Date(2026, 11, 6).toISOString())
    expect(lastRequest().searchParams.get('date_to')).toBe(new Date(2026, 11, 13).toISOString())
  })

  it('refreshes through the hook and delegates export to the provided callback', async () => {
    const user = userEvent.setup()
    const onExport = vi.fn()
    renderPage({ onExport })
    await screen.findByRole('button', { name: 'Show details for event 200' })
    await user.click(screen.getByRole('button', { name: 'Refresh' }))
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2))
    await user.click(screen.getByRole('button', { name: 'Export log' }))
    expect(onExport).toHaveBeenCalledOnce()
  })
})

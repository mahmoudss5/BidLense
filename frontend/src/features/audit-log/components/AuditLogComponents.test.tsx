import { fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { defaultAuditFilters } from '../config/auditLog'
import { sampleAuditLogs } from '../data/sampleAuditLogs'
import { AuditLogFilters } from './AuditLogFilters'
import { AuditLogPagination } from './AuditLogPagination'
import { AuditLogTable } from './AuditLogTable'

describe('audit log UI', () => {
  it('expands one event at a time and supports keyboard toggling', async () => {
    const user = userEvent.setup()
    render(<AuditLogTable entries={sampleAuditLogs} />)
    const first = screen.getByRole('button', { name: 'Show details for event 142' })
    expect(first).toHaveAttribute('aria-expanded', 'false')
    first.focus()
    await user.keyboard('{Enter}')
    const details = screen.getByRole('region', { name: 'Details for event 142' })
    expect(first).toHaveAttribute('aria-expanded', 'true')
    expect(document.getElementById(first.getAttribute('aria-controls')!)).toBe(details)
    expect(within(details).getByText('update_user')).toBeVisible()
    await user.click(screen.getByRole('button', { name: 'Show details for event 140' }))
    expect(screen.queryByRole('region', { name: 'Details for event 142' })).not.toBeInTheDocument()
    expect(screen.getByRole('region', { name: 'Details for event 140' })).toBeVisible()
    await user.keyboard(' ')
    expect(screen.queryByRole('region')).not.toBeInTheDocument()
  })

  it('renders audit records without requiring user profile metadata', () => {
    const entry = sampleAuditLogs[0]
    render(
      <AuditLogTable
        entries={[
          { ...entry, user_id: null, full_name: null, email: null },
          { ...entry, id: 143, user_id: 25, full_name: null, email: null },
        ]}
      />,
    )
    expect(screen.getByText('Unknown user')).toBeVisible()
    expect(screen.getByText('User #25')).toBeVisible()
    expect(screen.getAllByText('Account details unavailable')).toHaveLength(2)
  })

  it('passes controlled filter changes to the caller without fetching data', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(<AuditLogFilters values={defaultAuditFilters} onChange={onChange} />)
    fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'Mariam' } })
    expect(onChange).toHaveBeenLastCalledWith({ search: 'Mariam' })
    await user.selectOptions(screen.getByLabelText('Filter by action'), 'login')
    expect(onChange).toHaveBeenLastCalledWith({ action: 'login' })
    await user.selectOptions(screen.getByLabelText('Filter by result'), 'failure')
    expect(onChange).toHaveBeenLastCalledWith({ result: 'failure' })
    await user.selectOptions(screen.getByLabelText('Date range'), 'last_30_days')
    expect(onChange).toHaveBeenLastCalledWith({ period: 'last_30_days' })
    expect(screen.getByRole('button', { name: 'Apply filters' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Reset filters' })).toBeDisabled()
  })

  it('passes backend offsets and limits to callbacks without requiring a total', async () => {
    const user = userEvent.setup()
    const onPageChange = vi.fn()
    const onLimitChange = vi.fn()
    const { rerender } = render(
      <AuditLogPagination
        count={10}
        skip={10}
        limit={10}
        onPageChange={onPageChange}
        onLimitChange={onLimitChange}
      />,
    )
    expect(screen.getByText('Showing 11–20 events')).toBeVisible()
    await user.click(screen.getByRole('button', { name: 'Previous' }))
    expect(onPageChange).toHaveBeenLastCalledWith(0)
    await user.click(screen.getByRole('button', { name: 'Next' }))
    expect(onPageChange).toHaveBeenLastCalledWith(20)
    await user.selectOptions(screen.getByLabelText('Rows per page'), '25')
    expect(onLimitChange).toHaveBeenCalledWith(25)
    rerender(<AuditLogPagination count={3} skip={20} limit={10} onPageChange={onPageChange} />)
    expect(screen.getByText('Showing 21–23 events')).toBeVisible()
    expect(screen.getByRole('button', { name: 'Next' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Previous' })).toBeEnabled()
  })

  it('handles the first page, an empty page, and an explicit end-of-results flag', () => {
    const onPageChange = vi.fn()
    const { rerender } = render(
      <AuditLogPagination
        count={10}
        skip={0}
        limit={10}
        hasNext={false}
        onPageChange={onPageChange}
      />,
    )
    expect(screen.getByRole('button', { name: 'Previous' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Next' })).toBeDisabled()
    rerender(<AuditLogPagination count={0} skip={30} limit={10} onPageChange={onPageChange} />)
    expect(screen.getByText('Showing 0 events')).toBeVisible()
    expect(screen.getByRole('button', { name: 'Previous' })).toBeEnabled()
    expect(screen.getByRole('button', { name: 'Next' })).toBeDisabled()
  })

  it('renders loading, error/retry, and empty/reset states from props', async () => {
    const user = userEvent.setup()
    const onRetry = vi.fn()
    const onResetFilters = vi.fn()
    const { rerender } = render(<AuditLogTable entries={[]} isLoading />)
    expect(screen.getByRole('status')).toHaveTextContent('Loading activity')
    rerender(<AuditLogTable entries={[]} error="Unable to load activity." onRetry={onRetry} />)
    expect(screen.getByRole('alert')).toHaveTextContent('Unable to load activity.')
    await user.click(screen.getByRole('button', { name: 'Try again' }))
    expect(onRetry).toHaveBeenCalledOnce()
    rerender(<AuditLogTable entries={[]} onResetFilters={onResetFilters} />)
    expect(screen.getByRole('heading', { name: 'No audit events' })).toBeVisible()
    await user.click(screen.getByRole('button', { name: 'Clear filters' }))
    expect(onResetFilters).toHaveBeenCalledOnce()
  })
})

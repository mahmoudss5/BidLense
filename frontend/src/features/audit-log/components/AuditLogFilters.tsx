import { CalendarDays, ChevronDown } from 'lucide-react'
import { useId } from 'react'
import { Button } from '../../../shared/components/Button'
import { SearchField } from '../../../shared/components/SearchField'
import { SelectField } from '../../../shared/components/SelectField'
import { auditActionLabels } from '../config/auditLog'
import type { AuditLogFilterValues } from '../interfaces/auditLogInteraces'

interface AuditLogFiltersProps {
  values: AuditLogFilterValues
  onChange?: (changes: Partial<AuditLogFilterValues>) => void
  onApply?: (filters: AuditLogFilterValues) => void
  onReset?: () => void
  disabled?: boolean
}

export function AuditLogFilters({
  onApply,
  onReset,
  values,
  onChange,
  disabled = false,
}: AuditLogFiltersProps) {
  const periodId = useId()
  return (
    <form
      aria-label="Audit log filters"
      className="mb-4"
      onSubmit={(event) => {
        event.preventDefault()
        if (disabled || !onChange) return
        onApply?.(values)
      }}
    >
      <fieldset
        disabled={disabled || !onChange}
        className="grid min-w-0 gap-3 rounded-lg border border-border/70 bg-white p-3 sm:grid-cols-2 xl:grid-cols-[minmax(16rem,1.7fr)_1fr_1fr_1.15fr]"
      >
        <legend className="sr-only">Filter audit log</legend>
        <SearchField
          label="Filter audit log by email"
          placeholder="Enter full email address"
          value={values.search}
          onChange={(search) => onChange?.({ search })}
        />
        <SelectField
          label="Filter by action"
          value={values.action}
          onChange={(event) =>
            onChange?.({ action: event.target.value as AuditLogFilterValues['action'] })
          }
        >
          <option value="">All actions</option>
          {Object.entries(auditActionLabels).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </SelectField>
        <SelectField
          label="Filter by result"
          value={values.result}
          onChange={(event) =>
            onChange?.({ result: event.target.value as AuditLogFilterValues['result'] })
          }
        >
          <option value="">All results</option>
          <option value="success">Success</option>
          <option value="failure">Failed</option>
        </SelectField>
        <div className="relative">
          <label htmlFor={periodId} className="sr-only">
            Date range
          </label>
          <CalendarDays
            size={17}
            className="pointer-events-none absolute top-3 left-3 text-muted"
            aria-hidden="true"
          />
          <select
            id={periodId}
            value={values.period}
            onChange={(event) =>
              onChange?.({ period: event.target.value as AuditLogFilterValues['period'] })
            }
            className="h-10 w-full cursor-pointer appearance-none rounded-md border border-border bg-white py-2 pr-9 pl-10 text-sm text-ink focus-visible:outline-2 focus-visible:outline-focus"
          >
            <option value="all">All time</option>
            <option value="today">Today</option>
            <option value="last_7_days">Last 7 days</option>
            <option value="last_30_days">Last 30 days</option>
          </select>
          <ChevronDown
            size={16}
            className="pointer-events-none absolute top-3 right-3 text-muted"
            aria-hidden="true"
          />
        </div>
        <div className="col-span-full flex flex-wrap justify-end gap-2">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            className="min-h-10"
            onClick={onReset}
            disabled={!onReset}
          >
            Reset filters
          </Button>
          <Button type="submit" size="sm" className="min-h-10" disabled={!onApply}>
            Apply filters
          </Button>
        </div>
      </fieldset>
    </form>
  )
}

import { Button } from '../../../shared/components/Button'
import { SearchField } from '../../../shared/components/SearchField'
import { SelectField } from '../../../shared/components/SelectField'
import { userRoleLabels, userStatusLabels } from '../config/userManagement'
import type { UserFilterValues } from '../interfaces/userManagement'

interface UserFiltersProps {
  values: UserFilterValues
  onChange?: (changes: Partial<UserFilterValues>) => void
  onApply?: (filters: UserFilterValues) => void
  onReset?: () => void
  disabled?: boolean
}

export function UserFilters({
  values,
  onChange,
  onApply,
  onReset,
  disabled = false,
}: UserFiltersProps) {
  return (
    <form
      aria-label="User filters"
      className="mb-4"
      onSubmit={(event) => {
        event.preventDefault()
        if (disabled || !onChange) return
        onApply?.(values)
      }}
    >
      <fieldset
        disabled={disabled || !onChange}
        className="grid min-w-0 gap-3 rounded-lg border border-border/70 bg-white p-3 sm:grid-cols-2 xl:grid-cols-[minmax(14rem,2fr)_1fr_1fr_minmax(12rem,1.4fr)_auto]"
      >
        <legend className="sr-only">Filter users</legend>
        <SearchField
          label="Search users by name or email"
          placeholder="Search by name or email"
          value={values.search}
          onChange={(search) => onChange?.({ search })}
        />
        <SelectField
          label="Filter by role"
          value={values.role}
          onChange={(event) => onChange?.({ role: event.target.value as UserFilterValues['role'] })}
        >
          <option value="">All roles</option>
          {Object.entries(userRoleLabels).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </SelectField>
        <SelectField
          label="Filter by status"
          value={values.status}
          onChange={(event) =>
            onChange?.({ status: event.target.value as UserFilterValues['status'] })
          }
        >
          <option value="">All statuses</option>
          {Object.entries(userStatusLabels).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </SelectField>
        <SearchField
          label="Filter by the user who added them"
          placeholder="Added by (name or email)"
          value={values.added_by}
          onChange={(added_by) => onChange?.({ added_by })}
        />
        <div className="flex flex-wrap justify-end gap-2 sm:col-span-2 xl:col-span-1">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            className="min-h-10"
            onClick={onReset}
            disabled={!onReset}
          >
            Reset
          </Button>
          <Button type="submit" size="sm" className="min-h-10" disabled={!onApply}>
            Apply filters
          </Button>
        </div>
      </fieldset>
    </form>
  )
}

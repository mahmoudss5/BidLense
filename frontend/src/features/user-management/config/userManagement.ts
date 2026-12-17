import type { UserFilterValues, UserRole, UserStatus } from '../interfaces/userManagement'

export const userRoleLabels: Record<UserRole, string> = {
  admin: 'Admin',
  user: 'User',
}

export const userStatusLabels: Record<UserStatus, string> = {
  active: 'Active',
  inactive: 'Inactive',
}

export const defaultUserFilters: UserFilterValues = {
  search: '',
  role: '',
  status: '',
  added_by: '',
}

export const userPageSizes = [10, 25, 50, 100]

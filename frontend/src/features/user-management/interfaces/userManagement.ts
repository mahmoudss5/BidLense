export type UserRole = 'admin' | 'user'
export type UserStatus = 'active' | 'inactive'

// Mirrors the backend `UserOut` schema.
export interface ManagedUser {
  id: number
  email: string
  full_name: string
  role: UserRole
  is_active: boolean
  created_at: string
  /** Name of the user who created this account; null when nobody did (e.g. the seeded admin). */
  added_by: string | null
}

// Query params of GET /admin/users.
export interface UserParams {
  search?: string
  role?: UserRole
  is_active?: boolean
  added_by?: string
  skip: number
  limit: number
}

// Mirrors the backend `AdminUserCreate` / `AdminUserUpdate` schemas.
export interface UserCreatePayload {
  email: string
  full_name: string
  password: string
  role: UserRole
  is_active: boolean
}

export type UserUpdatePayload = Partial<UserCreatePayload>

// Mirrors the backend `DashboardStats` schema.
export interface UserStats {
  total_users: number
  active_users: number
  inactive_users: number
  admin_users: number
  regular_users: number
}

export interface UserFilterValues {
  search: string
  role: UserRole | ''
  status: UserStatus | ''
  added_by: string 
}

// Mirrors `AdminUserCreate` / `AdminUserUpdate`. In edit mode an empty password means "keep current".
export interface UserFormValues {
  full_name: string
  email: string
  password: string
  role: UserRole
  is_active: boolean
}

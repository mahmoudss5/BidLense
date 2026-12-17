import type {
  ManagedUser,
  UserCreatePayload,
  UserFormValues,
  UserUpdatePayload,
} from '../interfaces/userManagement'

export function toCreatePayload(values: UserFormValues): UserCreatePayload {
  return {
    full_name: values.full_name,
    email: values.email,
    password: values.password,
    role: values.role,
    is_active: values.is_active,
  }
}

// The API rejects an empty PATCH ("No changes provided"), so only send what actually changed.
export function buildUserUpdate(user: ManagedUser, values: UserFormValues): UserUpdatePayload {
  const changes: UserUpdatePayload = {}
  if (values.full_name !== user.full_name) changes.full_name = values.full_name
  if (values.email !== user.email.toLowerCase()) changes.email = values.email
  if (values.password) changes.password = values.password
  if (values.role !== user.role) changes.role = values.role
  if (values.is_active !== user.is_active) changes.is_active = values.is_active
  return changes
}

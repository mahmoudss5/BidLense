import type { ManagedUser, UserStats } from '../interfaces/userManagement'

// Static UI fixtures, never fetched from or written to the backend.
export const sampleUsers: ManagedUser[] = [
  {
    id: 1,
    full_name: 'System Admin',
    email: 'admin@example.com',
    role: 'admin',
    is_active: true,
    created_at: '2026-12-01T08:00:00+02:00',
    added_by: null,
  },
  {
    id: 2,
    full_name: 'Mariam Ashraf',
    email: 'mariam@example.com',
    role: 'user',
    is_active: true,
    created_at: '2026-12-03T10:15:00+02:00',
    added_by: 'System Admin',
  },
  {
    id: 3,
    full_name: 'Omar Hassan',
    email: 'omar@example.com',
    role: 'user',
    is_active: false,
    created_at: '2026-12-05T13:40:00+02:00',
    added_by: 'System Admin',
  },
  {
    id: 4,
    full_name: 'Sara Ahmed',
    email: 'sara@example.com',
    role: 'admin',
    is_active: true,
    created_at: '2026-12-08T09:05:00+02:00',
    added_by: 'System Admin',
  },
  {
    id: 5,
    full_name: 'Youssef Nabil',
    email: 'youssef@example.com',
    role: 'user',
    is_active: true,
    created_at: '2026-12-10T16:30:00+02:00',
    added_by: 'Sara Ahmed',
  },
]

export const sampleUserStats: UserStats = {
  total_users: 5,
  active_users: 4,
  inactive_users: 1,
  admin_users: 2,
  regular_users: 3,
}

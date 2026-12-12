import type { AuditLogEntry } from '../interfaces/auditLogInteraces'

const users = {
  mahmoud: { full_name: 'Mahmoud Aziz', email: 'mahmoud@example.com' },
  mariam: { full_name: 'Mariam Ashraf', email: 'mariam@example.com' },
  omar: { full_name: 'Omar Hassan', email: 'omar@example.com' },
  sara: { full_name: 'Sara Ahmed', email: 'sara@example.com' },
}

// Static UI fixtures, never fetched from or written to the backend.
export const sampleAuditLogs: AuditLogEntry[] = [
  {
    id: 142,
    user_id: 1,
    ...users.mahmoud,
    action: 'update_user',
    result: 'success',
    timestamp: '2026-12-12T10:42:08+02:00',
  },
  {
    id: 141,
    user_id: 2,
    ...users.mariam,
    action: 'login',
    result: 'success',
    timestamp: '2026-12-12T10:38:51+02:00',
  },
  {
    id: 140,
    user_id: 3,
    ...users.omar,
    action: 'login',
    result: 'failure',
    timestamp: '2026-12-12T10:35:14+02:00',
  },
  {
    id: 139,
    user_id: 1,
    ...users.mahmoud,
    action: 'add_user',
    result: 'success',
    timestamp: '2026-12-12T10:31:22+02:00',
  },
  {
    id: 138,
    user_id: 1,
    ...users.mahmoud,
    action: 'send_welcome_email',
    result: 'success',
    timestamp: '2026-12-12T10:28:09+02:00',
  },
  {
    id: 137,
    user_id: 4,
    ...users.sara,
    action: 'update_user',
    result: 'success',
    timestamp: '2026-12-12T10:21:43+02:00',
  },
  {
    id: 136,
    user_id: 1,
    ...users.mahmoud,
    action: 'delete_user',
    result: 'success',
    timestamp: '2026-12-12T10:16:05+02:00',
  },
  {
    id: 135,
    user_id: 3,
    ...users.omar,
    action: 'logout',
    result: 'success',
    timestamp: '2026-12-12T10:09:37+02:00',
  },
]

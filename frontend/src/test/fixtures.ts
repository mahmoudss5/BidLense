import type { AuthUser, LoginResponse } from '../features/auth/interfaces/auth'

export const testUser: AuthUser = {
  id: 1,
  email: 'analyst@example.com',
  full_name: 'Tender Analyst',
  role: 'user',
  is_active: true,
  created_at: '2026-12-02T08:00:00Z',
}

export const testToken: LoginResponse = {
  access_token: 'test-access-token',
  token_type: 'bearer',
  expires_in: 3600,
}

export function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}

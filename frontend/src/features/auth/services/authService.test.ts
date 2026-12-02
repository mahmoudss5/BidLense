import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ApiError } from '../../../shared/api/ApiError'
import { jsonResponse, testToken, testUser } from '../../../test/fixtures'
import { authService } from './authService'
import { authStorage } from './authStorage'

const credentials = { email: ' ANALYST@EXAMPLE.COM ', password: ' A+password&123 ' }

describe('authentication service and API contract', () => {
  const fetchMock = vi.fn<typeof fetch>()

  beforeEach(() => {
    fetchMock.mockReset()
    vi.stubGlobal('fetch', fetchMock)
  })

  it('sends an OAuth2 form, normalizes email, and preserves the exact password', async () => {
    fetchMock
      .mockResolvedValueOnce(jsonResponse(testToken))
      .mockResolvedValueOnce(jsonResponse(testUser))
    const session = await authService.signIn(credentials)
    const [url, options] = fetchMock.mock.calls[0]
    expect(url).toBe('/api/v1/auth/login')
    expect(options?.method).toBe('POST')
    expect(new Headers(options?.headers).get('Content-Type')).toBe(
      'application/x-www-form-urlencoded',
    )
    expect(options?.body).toBeInstanceOf(URLSearchParams)
    const body = options?.body as URLSearchParams
    expect(body.get('username')).toBe('analyst@example.com')
    expect(body.get('password')).toBe(credentials.password)
    expect(session.user).toEqual(testUser)
    expect(authStorage.read()?.accessToken).toBe(testToken.access_token)
    expect(sessionStorage.getItem('bidlens.auth')).not.toContain(credentials.password)
  })

  it('loads the real user with a bearer token before saving a session', async () => {
    fetchMock
      .mockResolvedValueOnce(jsonResponse(testToken))
      .mockResolvedValueOnce(jsonResponse(testUser))
    await authService.signIn(credentials)
    const [url, options] = fetchMock.mock.calls[1]
    expect(url).toBe('/api/v1/users/me')
    expect(new Headers(options?.headers).get('Authorization')).toBe(
      `Bearer ${testToken.access_token}`,
    )
  })

  it.each([
    [401, 'Incorrect email or password'],
    [403, 'Your account is inactive'],
  ])('keeps the backend error for a rejected login (%s)', async (status, detail) => {
    fetchMock.mockResolvedValueOnce(jsonResponse({ detail }, status))
    await expect(authService.signIn(credentials)).rejects.toMatchObject({ message: detail, status })
    expect(authStorage.read()).toBeNull()
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })

  it('does not persist the token when loading the profile fails', async () => {
    fetchMock
      .mockResolvedValueOnce(jsonResponse(testToken))
      .mockResolvedValueOnce(jsonResponse({ detail: 'Your account is inactive' }, 403))
    await expect(authService.signIn(credentials)).rejects.toBeInstanceOf(ApiError)
    expect(authStorage.read()).toBeNull()
  })

  it('turns network failures into an actionable error', async () => {
    fetchMock.mockRejectedValueOnce(new TypeError('Failed to fetch'))
    await expect(authService.signIn(credentials)).rejects.toMatchObject({
      status: 0,
      message: expect.stringContaining('Check your connection'),
    })
  })

  it('handles an HTML proxy error without displaying internal server information', async () => {
    fetchMock.mockResolvedValueOnce(new Response('<html>internal error</html>', { status: 502 }))
    await expect(authService.signIn(credentials)).rejects.toMatchObject({
      status: 502,
      message: 'The server could not complete your request. Please try again.',
    })
  })

  it('rejects malformed successful responses', async () => {
    fetchMock.mockResolvedValueOnce(new Response('not JSON', { status: 200 }))
    await expect(authService.signIn(credentials)).rejects.toMatchObject({ status: 502 })
  })

  it.each([0, -1])('rejects an invalid token lifetime of %s', async (expires_in) => {
    fetchMock.mockResolvedValueOnce(jsonResponse({ ...testToken, expires_in }))
    await expect(authService.signIn(credentials)).rejects.toMatchObject({ status: 502 })
    expect(authStorage.read()).toBeNull()
  })

  it('restores a stored session by revalidating the user on the backend', async () => {
    const expiresAt = Date.now() + 60000
    authStorage.save({ accessToken: testToken.access_token, expiresAt })
    fetchMock.mockResolvedValueOnce(jsonResponse(testUser))
    await expect(authService.restoreSession()).resolves.toEqual({ user: testUser, expiresAt })
  })

  it.each([401, 403])('clears a stored session rejected by the backend (%s)', async (status) => {
    authStorage.save({ accessToken: testToken.access_token, expiresAt: Date.now() + 60000 })
    fetchMock.mockResolvedValueOnce(jsonResponse({ detail: 'No access' }, status))
    await expect(authService.restoreSession()).resolves.toBeNull()
    expect(authStorage.read()).toBeNull()
  })

  it('preserves a stored token during a temporary server outage', async () => {
    authStorage.save({ accessToken: testToken.access_token, expiresAt: Date.now() + 60000 })
    fetchMock.mockResolvedValueOnce(jsonResponse({ detail: 'Unavailable' }, 503))
    await expect(authService.restoreSession()).rejects.toMatchObject({ status: 503 })
    expect(authStorage.read()?.accessToken).toBe(testToken.access_token)
  })

  it('discards expired storage without making a request', async () => {
    authStorage.save({ accessToken: testToken.access_token, expiresAt: Date.now() - 1 })
    await expect(authService.restoreSession()).resolves.toBeNull()
    expect(sessionStorage.getItem('bidlens.auth')).toBeNull()
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('discards corrupted storage without crashing', async () => {
    sessionStorage.setItem('bidlens.auth', '{broken')
    await expect(authService.restoreSession()).resolves.toBeNull()
    expect(sessionStorage.getItem('bidlens.auth')).toBeNull()
  })

  it('does not save a session if its request was cancelled', async () => {
    const controller = new AbortController()
    fetchMock.mockResolvedValueOnce(jsonResponse(testToken)).mockImplementationOnce(async () => {
      controller.abort()
      return jsonResponse(testUser)
    })
    await expect(authService.signIn(credentials, controller.signal)).rejects.toMatchObject({
      name: 'AbortError',
    })
    expect(authStorage.read()).toBeNull()
  })
})

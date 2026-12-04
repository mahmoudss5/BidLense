import { act, renderHook } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import { jsonResponse, testToken, testUser } from '../../../test/fixtures'
import { authStorage } from '../services/authStorage'
import { useAuthSession } from './useAuthSession'

it('signs out and removes the stored token when the session expires', async () => {
  vi.useFakeTimers()
  vi.stubGlobal(
    'fetch',
    vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(jsonResponse({ ...testToken, expires_in: 1 }))
      .mockResolvedValueOnce(jsonResponse(testUser)),
  )
  const { result } = renderHook(() => useAuthSession())
  await act(async () => {})
  await act(async () => {
    await result.current.signIn({ email: testUser.email, password: 'MyPassword123!' })
  })
  expect(result.current.session?.user).toEqual(testUser)
  await act(async () => {
    await vi.advanceTimersByTimeAsync(1001)
  })
  expect(result.current.session).toBeNull()
  expect(result.current.initializationError).toBe('Your session has expired. Please sign in again.')
  expect(authStorage.read()).toBeNull()
})

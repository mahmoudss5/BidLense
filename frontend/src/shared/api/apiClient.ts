import { env } from '../../config/env'
import { ApiError } from './ApiError'
import type { ApiErrorResponse, ApiRequestOptions } from './interfaces'

async function getErrorMessage(response: Response): Promise<string> {
  if (response.status >= 500) {
    return 'The server could not complete your request. Please try again.'
  }

  try {
    const error = (await response.json()) as ApiErrorResponse
    if (typeof error.detail === 'string') return error.detail
    if (Array.isArray(error.detail)) {
      return error.detail.map((issue) => issue.msg).join('. ')
    }
  } catch {
    // A proxy can return a non-JSON error page.
  }

  return 'Something went wrong. Please try again.'
}

export async function apiClient<T>(
  path: string,
  { accessToken, headers: customHeaders, ...options }: ApiRequestOptions = {},
): Promise<T> {
  const headers = new Headers(customHeaders)
  headers.set('Accept', 'application/json')
  if (accessToken) headers.set('Authorization', `Bearer ${accessToken}`)

  let response: Response
  try {
    response = await fetch(`${env.apiBaseUrl}${path}`, { ...options, headers })
  } catch (error) {
    if (options.signal?.aborted) throw error
    throw new ApiError('We could not reach BidLens. Check your connection and try again.', 0)
  }

  if (!response.ok) {
    throw new ApiError(await getErrorMessage(response), response.status)
  }

  if (response.status === 204) return undefined as T

  try {
    return (await response.json()) as T
  } catch {
    throw new ApiError('The server returned an unexpected response. Please try again.', 502)
  }
}

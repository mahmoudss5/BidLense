import type { StoredToken } from '../interfaces/auth'

const STORAGE_KEY = 'bidlens.auth'

function isStoredToken(value: unknown): value is StoredToken {
  if (typeof value !== 'object' || value === null) return false
  const token = value as Partial<StoredToken>
  return (
    typeof token.accessToken === 'string' &&
    token.accessToken.length > 0 &&
    typeof token.expiresAt === 'number' &&
    Number.isFinite(token.expiresAt)
  )
}

export const authStorage = {
  read(): StoredToken | null {
    try {
      const raw = sessionStorage.getItem(STORAGE_KEY)
      if (!raw) return null
      const token: unknown = JSON.parse(raw)
      if (isStoredToken(token) && token.expiresAt > Date.now()) return token
      this.clear()
    } catch {
      this.clear()
    }
    return null
  },

  save(token: StoredToken): void {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(token))
    } catch {
      // Sign-in still works in memory if the browser blocks session storage.
    }
  },

  clear(): void {
    try {
      sessionStorage.removeItem(STORAGE_KEY)
    } catch {
      // Storage may be unavailable in a restricted browser session.
    }
  },
}

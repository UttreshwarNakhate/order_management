/**
 * Thin, type-safe wrapper around localStorage. Every method swallows
 * storage exceptions (quota errors, private-browsing restrictions, SSR)
 * so a storage failure never crashes the app — it just falls back to
 * in-memory state for that session.
 */
export const storageHelper = {
  get<T>(key: string): T | null {
    try {
      const raw = localStorage.getItem(key)
      return raw ? (JSON.parse(raw) as T) : null
    } catch {
      return null
    }
  },

  set<T>(key: string, value: T): void {
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch {
      // Ignore write failures (quota exceeded, private mode, etc.)
    }
  },

  remove(key: string): void {
    try {
      localStorage.removeItem(key)
    } catch {
      // Ignore
    }
  },
}

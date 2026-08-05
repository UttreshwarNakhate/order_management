import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { STORAGE_KEYS } from '@/constants/storageKeys'
import type { AuthTokens, User } from '../types/auth.types'

export type AuthStatus = 'idle' | 'loading' | 'authenticated' | 'unauthenticated'

interface AuthState {
  user: User | null
  accessToken: string | null
  refreshToken: string | null
  status: AuthStatus
  setSession: (user: User, tokens: AuthTokens) => void
  setAccessToken: (accessToken: string) => void
  updateTokens: (tokens: AuthTokens) => void
  setStatus: (status: AuthStatus) => void
  clearSession: () => void
}

/**
 * Security note: the access token is intentionally kept OUT of the
 * persisted slice below (see `partialize`). It lives only in memory,
 * so it's wiped on every full page reload and never touches
 * localStorage — the credential with the most immediate blast radius
 * if a page were ever compromised by XSS gets the shortest possible
 * lifetime. The refresh token is persisted so a reload doesn't force a
 * fresh login; in a production system with an httpOnly-cookie-issuing
 * backend, this persistence would be removed entirely and the browser
 * would carry the refresh token automatically via `withCredentials` —
 * no application code besides this store would need to change.
 */
export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      accessToken: null,
      refreshToken: null,
      status: 'idle',

      setSession: (user, tokens) =>
        set({
          user,
          accessToken: tokens.accessToken,
          refreshToken: tokens.refreshToken,
          status: 'authenticated',
        }),

      setAccessToken: (accessToken) => set({ accessToken }),

      updateTokens: (tokens) =>
        set({ accessToken: tokens.accessToken, refreshToken: tokens.refreshToken }),

      setStatus: (status) => set({ status }),

      clearSession: () =>
        set({ user: null, accessToken: null, refreshToken: null, status: 'unauthenticated' }),
    }),
    {
      name: STORAGE_KEYS.AUTH,
      partialize: (state) => ({ user: state.user, refreshToken: state.refreshToken }),
    },
  ),
)

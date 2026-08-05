import type { NavigateFunction } from 'react-router-dom'
import { registerAuthHandlers } from '@/services/axios'
import { APP_ROUTES } from '@/constants/routes'
import { authService } from './services/auth.service'
import { useAuthStore } from './store/auth.store'

/**
 * Refreshes the session using the stored refresh token and updates the
 * store with the (rotated) tokens. Returns the new access token, or
 * null if there was nothing to refresh or the refresh was rejected.
 * Shared by the axios 401 interceptor and by session bootstrap on
 * app load, so there is exactly one place that knows how to refresh.
 */
export async function performTokenRefresh(): Promise<string | null> {
  const { refreshToken } = useAuthStore.getState()
  if (!refreshToken) return null

  try {
    const tokens = await authService.refreshToken(refreshToken)
    useAuthStore.getState().updateTokens(tokens)
    return tokens.accessToken
  } catch {
    return null
  }
}

/** Called once at app startup to connect the generic API layer to this feature. */
export function initAuthBridge(navigate: NavigateFunction): void {
  registerAuthHandlers({
    getAccessToken: () => useAuthStore.getState().accessToken,
    refreshAccessToken: performTokenRefresh,
    onAuthFailure: () => {
      useAuthStore.getState().clearSession()
      navigate(APP_ROUTES.LOGIN, { replace: true })
    },
  })
}

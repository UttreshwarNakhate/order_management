import { useEffect, useRef } from 'react'
import { authService } from '../services/auth.service'
import { useAuthStore } from '../store/auth.store'
import { performTokenRefresh } from '../authBridge'

/**
 * Runs once at app startup. If a refresh token survived a reload, it's
 * exchanged for a fresh access token and the current user is re-fetched
 * from the server (rather than trusting the persisted copy) before the
 * app is allowed to render protected routes.
 */
export function useSessionBootstrap() {
  const hasRun = useRef(false)

  useEffect(() => {
    if (hasRun.current) return
    hasRun.current = true

    async function bootstrap() {
      const { refreshToken, setStatus, setSession, clearSession } = useAuthStore.getState()

      if (!refreshToken) {
        setStatus('unauthenticated')
        return
      }

      setStatus('loading')
      const newAccessToken = await performTokenRefresh()

      if (!newAccessToken) {
        clearSession()
        return
      }

      try {
        const user = await authService.getCurrentUser()
        const rotatedRefreshToken = useAuthStore.getState().refreshToken
        if (rotatedRefreshToken) {
          setSession(user, { accessToken: newAccessToken, refreshToken: rotatedRefreshToken })
        } else {
          clearSession()
        }
      } catch {
        clearSession()
      }
    }

    if (useAuthStore.persist.hasHydrated()) {
      void bootstrap()
    } else {
      const unsubscribe = useAuthStore.persist.onFinishHydration(() => {
        void bootstrap()
      })
      return unsubscribe
    }
  }, [])
}

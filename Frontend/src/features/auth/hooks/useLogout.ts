import { useMutation } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { authService } from '../services/auth.service'
import { useAuthStore } from '../store/auth.store'
import { APP_ROUTES } from '@/constants/routes'

export function useLogout() {
  const clearSession = useAuthStore((state) => state.clearSession)
  const refreshToken = useAuthStore((state) => state.refreshToken)
  const navigate = useNavigate()

  const logoutMutation = useMutation({
    mutationFn: () => authService.logout(refreshToken),
    // Session is cleared client-side no matter how the server call
    // resolves — a failed logout request shouldn't be able to trap the
    // user in an authenticated-looking UI.
    onSettled: () => {
      clearSession()
      navigate(APP_ROUTES.LOGIN, { replace: true })
    },
  })

  return {
    logout: () => logoutMutation.mutate(),
    isLoggingOut: logoutMutation.isPending,
  }
}

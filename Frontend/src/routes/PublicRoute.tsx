import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '@/features/auth/hooks/useAuth'
import { Loader } from '@/components/common/Loader'
import { APP_ROUTES } from '@/constants/routes'

interface LocationState {
  from?: { pathname: string }
}

export function PublicRoute() {
  const { status, isAuthenticated } = useAuth()
  const location = useLocation()

  if (status === 'idle' || status === 'loading') {
    return <Loader label="Checking your session…" />
  }

  if (isAuthenticated) {
    const redirectTo = (location.state as LocationState | null)?.from?.pathname
    return <Navigate to={redirectTo ?? APP_ROUTES.MENU} replace />
  }

  return <Outlet />
}

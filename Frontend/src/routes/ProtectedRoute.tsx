import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '@/features/auth/hooks/useAuth'
import { Loader } from '@/components/common/Loader'
import { APP_ROUTES } from '@/constants/routes'

export function ProtectedRoute() {
  const { status, isAuthenticated } = useAuth()
  const location = useLocation()

  if (status === 'idle' || status === 'loading') {
    return <Loader label="Checking your session…" />
  }

  if (!isAuthenticated) {
    return <Navigate to={APP_ROUTES.LOGIN} state={{ from: location }} replace />
  }

  return <Outlet />
}

import { lazy, Suspense, useEffect, type ReactNode } from 'react'
import { createBrowserRouter, Outlet, RouterProvider, useNavigate } from 'react-router-dom'
import { Layout } from '@/components/layout/Layout'
import { Loader } from '@/components/common/Loader'
import { APP_ROUTES } from '@/constants/routes'
import { ProtectedRoute } from './ProtectedRoute'
import { PublicRoute } from './PublicRoute'
import { useSessionBootstrap } from '@/features/auth/hooks/useSessionBootstrap'
import { initAuthBridge } from '@/features/auth/authBridge'

const MenuPage = lazy(() => import('@/pages/MenuPage'))
const CartPage = lazy(() => import('@/pages/CartPage'))
const CheckoutPage = lazy(() => import('@/pages/CheckoutPage'))
const OrderTrackingPage = lazy(() => import('@/pages/OrderTrackingPage'))
const NotFoundPage = lazy(() => import('@/pages/NotFoundPage'))
const LoginPage = lazy(() => import('@/features/auth/pages/LoginPage'))
const ForgotPasswordPage = lazy(() => import('@/features/auth/pages/ForgotPasswordPage'))

function withSuspense(element: ReactNode) {
  return <Suspense fallback={<Loader label="Loading page…" />}>{element}</Suspense>
}

/**
 * Rendered once, above every route. Restores a session from a
 * persisted refresh token (if any) and connects the generic axios
 * layer to the auth feature's store/service — the one call site for
 * `initAuthBridge`, since it needs `useNavigate`, which only exists
 * inside the router tree.
 */
function RootBootstrap() {
  useSessionBootstrap()
  const navigate = useNavigate()

  useEffect(() => {
    initAuthBridge(navigate)
  }, [navigate])

  return <Outlet />
}

const router = createBrowserRouter([
  {
    element: <RootBootstrap />,
    children: [
      {
        element: <PublicRoute />,
        children: [
          { path: APP_ROUTES.LOGIN, element: withSuspense(<LoginPage />) },
          { path: APP_ROUTES.FORGOT_PASSWORD, element: withSuspense(<ForgotPasswordPage />) },
        ],
      },
      {
        element: <ProtectedRoute />,
        children: [
          {
            element: <Layout />,
            children: [
              { path: APP_ROUTES.MENU, element: withSuspense(<MenuPage />) },
              { path: APP_ROUTES.CART, element: withSuspense(<CartPage />) },
              { path: APP_ROUTES.CHECKOUT, element: withSuspense(<CheckoutPage />) },
              {
                path: APP_ROUTES.ORDER_TRACKING,
                element: withSuspense(<OrderTrackingPage />),
              },
            ],
          },
        ],
      },
      { path: '*', element: withSuspense(<NotFoundPage />) },
    ],
  },
])

export function AppRouter() {
  return <RouterProvider router={router} />
}

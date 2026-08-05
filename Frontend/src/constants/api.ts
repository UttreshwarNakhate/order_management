export const API_ROUTES = {
  MENU: '/menu',
  ORDERS: '/orders',
  orderById: (id: string) => `/orders/${id}`,
  AUTH_LOGIN: '/auth/login',
  AUTH_LOGOUT: '/auth/logout',
  AUTH_REFRESH: '/auth/refresh',
  AUTH_ME: '/auth/me',
} as const

/**
 * Base URL for the backend API. Falls back to a same-origin `/api` path
 * (useful behind a dev proxy) when no environment variable is provided.
 */
export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ?? '/api'

/** How often the order tracking page polls for status updates, in ms. */
export const ORDER_POLL_INTERVAL_MS = 4000

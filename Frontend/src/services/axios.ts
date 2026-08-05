import axios, { type AxiosError, type InternalAxiosRequestConfig } from 'axios'
import { API_BASE_URL, API_ROUTES } from '@/constants/api'
import type { ApiError } from '@/types/api.types'

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10_000,
  headers: {
    'Content-Type': 'application/json',
  },
})

type RetryableConfig = InternalAxiosRequestConfig & { _retry?: boolean }
type ErrorBody = { message?: string; code?: string; errors?: Record<string, string> }

/**
 * Auth wiring lives entirely behind this seam. `axios.ts` never imports
 * the auth feature directly (no reverse dependency from the generic API
 * layer into a specific feature) — the auth module calls
 * `registerAuthHandlers` once, at app startup, to plug itself in.
 */
let getAccessToken: () => string | null = () => null
let refreshAccessToken: (() => Promise<string | null>) | null = null
let onAuthFailure: (() => void) | null = null

export function registerAuthHandlers(handlers: {
  getAccessToken: () => string | null
  refreshAccessToken: () => Promise<string | null>
  onAuthFailure: () => void
}): void {
  getAccessToken = handlers.getAccessToken
  refreshAccessToken = handlers.refreshAccessToken
  onAuthFailure = handlers.onAuthFailure
}

// Endpoints that must never trigger the refresh-and-retry dance
// themselves, or a failed login/refresh would recursively try to
// refresh forever.
const AUTH_ENDPOINTS_EXEMPT_FROM_REFRESH = [API_ROUTES.AUTH_LOGIN, API_ROUTES.AUTH_REFRESH]

apiClient.interceptors.request.use((config) => {
  const token = getAccessToken()
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Ensures concurrent 401s only trigger a single refresh request — every
// caller that lands here while a refresh is already in flight awaits
// the same promise instead of firing its own.
let pendingRefresh: Promise<string | null> | null = null

function refreshOnce(): Promise<string | null> {
  if (!refreshAccessToken) return Promise.resolve(null)

  if (!pendingRefresh) {
    pendingRefresh = refreshAccessToken().finally(() => {
      pendingRefresh = null
    })
  }
  return pendingRefresh
}

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError<ErrorBody>) => {
    const originalRequest = error.config as RetryableConfig | undefined
    const isExemptEndpoint = AUTH_ENDPOINTS_EXEMPT_FROM_REFRESH.some((path) =>
      originalRequest?.url?.includes(path),
    )

    if (
      error.response?.status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !isExemptEndpoint
    ) {
      originalRequest._retry = true
      const newAccessToken = await refreshOnce()

      if (newAccessToken) {
        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`
        return apiClient(originalRequest)
      }

      onAuthFailure?.()
    }

    return Promise.reject(normalizeApiError(error))
  },
)

function normalizeApiError(error: AxiosError<ErrorBody>): ApiError {
  if (error.response) {
    return {
      message: error.response.data?.message ?? 'Something went wrong. Please try again.',
      status: error.response.status,
      code: error.response.data?.code,
      fieldErrors: error.response.data?.errors,
    }
  }

  if (error.request) {
    return {
      message: 'Network error — please check your connection and try again.',
      status: null,
      code: 'NETWORK_ERROR',
    }
  }

  return {
    message: error.message || 'An unexpected error occurred.',
    status: null,
  }
}

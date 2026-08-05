import { afterEach, describe, expect, it, vi } from 'vitest'
import { http, HttpResponse } from 'msw'
import { server } from '@/mocks/server'
import { apiClient, registerAuthHandlers } from '@/services/axios'
import { API_BASE_URL, API_ROUTES } from '@/constants/api'

const menuUrl = `${API_BASE_URL}${API_ROUTES.MENU}`

describe('axios 401 refresh-and-retry interceptor', () => {
  afterEach(() => {
    registerAuthHandlers({
      getAccessToken: () => null,
      refreshAccessToken: async () => null,
      onAuthFailure: () => {},
    })
  })

  it('refreshes the token and retries the original request after a 401', async () => {
    let currentToken = 'expired_token'
    const refreshAccessToken = vi.fn(async () => {
      currentToken = 'fresh_token'
      return currentToken
    })
    const onAuthFailure = vi.fn()

    registerAuthHandlers({
      getAccessToken: () => currentToken,
      refreshAccessToken,
      onAuthFailure,
    })

    server.use(
      http.get(menuUrl, ({ request }) => {
        const auth = request.headers.get('Authorization')
        if (auth !== 'Bearer fresh_token') {
          return HttpResponse.json({ message: 'Token expired' }, { status: 401 })
        }
        return HttpResponse.json([{ id: 'itm_1', name: 'Test Item' }])
      }),
    )

    const response = await apiClient.get(API_ROUTES.MENU)

    expect(response.status).toBe(200)
    expect(refreshAccessToken).toHaveBeenCalledTimes(1)
    expect(onAuthFailure).not.toHaveBeenCalled()
  })

  it('calls onAuthFailure and rejects when refresh fails', async () => {
    const refreshAccessToken = vi.fn(async () => null)
    const onAuthFailure = vi.fn()

    registerAuthHandlers({
      getAccessToken: () => 'expired_token',
      refreshAccessToken,
      onAuthFailure,
    })

    server.use(http.get(menuUrl, () => HttpResponse.json({ message: 'nope' }, { status: 401 })))

    await expect(apiClient.get(API_ROUTES.MENU)).rejects.toMatchObject({ status: 401 })
    expect(refreshAccessToken).toHaveBeenCalledTimes(1)
    expect(onAuthFailure).toHaveBeenCalledTimes(1)
  })

  it('only triggers a single refresh for multiple concurrent 401s', async () => {
    let currentToken = 'expired_token'
    let refreshCallCount = 0

    const refreshAccessToken = vi.fn(async () => {
      refreshCallCount += 1
      await new Promise((resolve) => setTimeout(resolve, 50))
      currentToken = 'fresh_token'
      return currentToken
    })

    registerAuthHandlers({
      getAccessToken: () => currentToken,
      refreshAccessToken,
      onAuthFailure: () => {},
    })

    server.use(
      http.get(menuUrl, ({ request }) => {
        const auth = request.headers.get('Authorization')
        if (auth !== 'Bearer fresh_token') {
          return HttpResponse.json({ message: 'Token expired' }, { status: 401 })
        }
        return HttpResponse.json([])
      }),
    )

    const results = await Promise.all([
      apiClient.get(API_ROUTES.MENU),
      apiClient.get(API_ROUTES.MENU),
      apiClient.get(API_ROUTES.MENU),
    ])

    expect(results.every((r) => r.status === 200)).toBe(true)
    expect(refreshCallCount).toBe(1)
  })

  it('does not attempt to refresh for 401s on the login endpoint itself', async () => {
    const refreshAccessToken = vi.fn(async () => 'fresh_token')
    registerAuthHandlers({ getAccessToken: () => null, refreshAccessToken, onAuthFailure: () => {} })

    server.use(
      http.post(`${API_BASE_URL}${API_ROUTES.AUTH_LOGIN}`, () =>
        HttpResponse.json({ message: 'Invalid email or password.' }, { status: 401 }),
      ),
    )

    await expect(
      apiClient.post(API_ROUTES.AUTH_LOGIN, { email: 'x@example.com', password: 'wrong' }),
    ).rejects.toMatchObject({ status: 401 })

    expect(refreshAccessToken).not.toHaveBeenCalled()
  })
})

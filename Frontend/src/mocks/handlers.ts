import { http, HttpResponse, delay } from 'msw'
import { API_BASE_URL, API_ROUTES } from '@/constants/api'
import { mockDb } from './db'
import { mockAuthDb } from './authDb'
import type { CreateOrderPayload, DeliveryDetails, OrderItem } from '@/types/order.types'
import type { LoginCredentials } from '@/features/auth/types/auth.types'

const url = (path: string) => `${API_BASE_URL}${path}`

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0
}

function validateOrderPayload(body: unknown): string | null {
  const payload = body as Partial<CreateOrderPayload> | null

  if (!payload || !Array.isArray(payload.items) || payload.items.length === 0) {
    return 'Order must include at least one item.'
  }

  const itemsValid = payload.items.every(
    (item: Partial<OrderItem>) =>
      isNonEmptyString(item.menuItemId) &&
      isNonEmptyString(item.name) &&
      typeof item.price === 'number' &&
      typeof item.quantity === 'number' &&
      item.quantity > 0,
  )
  if (!itemsValid) return 'One or more order items are invalid.'

  const delivery = payload.delivery as Partial<DeliveryDetails> | undefined
  if (
    !delivery ||
    !isNonEmptyString(delivery.name) ||
    !isNonEmptyString(delivery.address) ||
    !isNonEmptyString(delivery.phone)
  ) {
    return 'Delivery details are incomplete.'
  }

  return null
}

export const handlers = [
  http.get(url(API_ROUTES.MENU), async () => {
    await delay(400)
    return HttpResponse.json(mockDb.getMenu())
  }),

  http.post(url(API_ROUTES.ORDERS), async ({ request }) => {
    await delay(600)
    const body = await request.json()
    const validationError = validateOrderPayload(body)

    if (validationError) {
      return HttpResponse.json({ message: validationError, code: 'VALIDATION_ERROR' }, { status: 422 })
    }

    const order = mockDb.createOrder(body as CreateOrderPayload)
    return HttpResponse.json(order, { status: 201 })
  }),

  http.get(url(API_ROUTES.orderById(':id')), async ({ params }) => {
    await delay(300)
    const id = params.id as string
    const order = mockDb.getOrderById(id)

    if (!order) {
      return HttpResponse.json({ message: 'Order not found', code: 'NOT_FOUND' }, { status: 404 })
    }

    return HttpResponse.json(order)
  }),

  http.post(url(API_ROUTES.AUTH_LOGIN), async ({ request }) => {
    await delay(500)
    const body = (await request.json()) as Partial<LoginCredentials> | null

    if (!body?.email || !body.password) {
      return HttpResponse.json(
        { message: 'Email and password are required.', code: 'VALIDATION_ERROR' },
        { status: 422 },
      )
    }

    const result = mockAuthDb.login(body.email, body.password)
    if (!result) {
      return HttpResponse.json(
        { message: 'Invalid email or password.', code: 'INVALID_CREDENTIALS' },
        { status: 401 },
      )
    }

    return HttpResponse.json(result)
  }),

  http.post(url(API_ROUTES.AUTH_REFRESH), async ({ request }) => {
    await delay(300)
    const body = (await request.json()) as { refreshToken?: string } | null
    const refreshToken = body?.refreshToken

    if (!refreshToken) {
      return HttpResponse.json({ message: 'Refresh token is required.' }, { status: 400 })
    }

    const tokens = mockAuthDb.refresh(refreshToken)
    if (!tokens) {
      return HttpResponse.json({ message: 'Session expired.', code: 'INVALID_REFRESH_TOKEN' }, { status: 401 })
    }

    return HttpResponse.json(tokens)
  }),

  http.post(url(API_ROUTES.AUTH_LOGOUT), async ({ request }) => {
    const body = (await request.json().catch(() => null)) as { refreshToken?: string } | null
    if (body?.refreshToken) mockAuthDb.logout(body.refreshToken)
    return new HttpResponse(null, { status: 204 })
  }),

  http.get(url(API_ROUTES.AUTH_ME), async ({ request }) => {
    await delay(200)
    const authHeader = request.headers.get('Authorization')
    const accessToken = authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : null
    const user = accessToken ? mockAuthDb.getUserForAccessToken(accessToken) : null

    if (!user) {
      return HttpResponse.json({ message: 'Not authenticated.', code: 'UNAUTHORIZED' }, { status: 401 })
    }

    return HttpResponse.json(user)
  }),
]

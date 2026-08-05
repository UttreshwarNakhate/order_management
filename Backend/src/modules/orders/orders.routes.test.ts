import { describe, expect, it } from 'vitest'
import request from 'supertest'
import { randomUUID } from 'node:crypto'
import { buildTestApp } from '../../tests/buildTestApp.js'
import { hashPassword } from '../../utils/password.utils.js'

const PIZZA_INPUT = {
  name: 'Margherita Pizza',
  description: 'Classic.',
  image: 'https://example.com/pizza.jpg',
  price: 14.5,
  category: 'Pizza',
}

const VALID_DELIVERY = {
  customerName: 'Jordan Lee',
  address: '123 Market Street',
  phone: '555-123-4567',
}

async function seedAdminAndGetToken(
  app: ReturnType<typeof buildTestApp>['app'],
  userRepository: ReturnType<typeof buildTestApp>['userRepository'],
) {
  const now = new Date()
  const credentials = { email: 'admin@example.com', password: 'AdminPass123' }
  userRepository.seed({
    id: randomUUID(),
    name: 'Admin User',
    email: credentials.email,
    password: await hashPassword(credentials.password),
    role: 'ADMIN',
    createdAt: now,
    updatedAt: now,
  })
  const res = await request(app).post('/api/v1/auth/login').send(credentials)
  return res.body.data.accessToken as string
}

async function registerUserAndGetToken(app: ReturnType<typeof buildTestApp>['app'], email: string) {
  const res = await request(app)
    .post('/api/v1/auth/register')
    .send({ name: 'Regular User', email, password: 'UserPass123' })
  return { token: res.body.data.accessToken as string, userId: res.body.data.user.id as string }
}

describe('POST /api/v1/orders', () => {
  it('places a guest order with no Authorization header', async () => {
    const { app, menuRepository } = buildTestApp()
    const pizza = await menuRepository.create(PIZZA_INPUT)

    const res = await request(app)
      .post('/api/v1/orders')
      .send({ ...VALID_DELIVERY, items: [{ menuId: pizza.id, quantity: 2 }] })

    expect(res.status).toBe(201)
    expect(res.body.data.total).toBe(29)
    expect(res.body.data.status).toBe('ORDER_RECEIVED')
    expect(res.body.data.userId).toBeNull()
  })

  it('attaches the userId for an authenticated request', async () => {
    const { app, menuRepository } = buildTestApp()
    const pizza = await menuRepository.create(PIZZA_INPUT)
    const { token, userId } = await registerUserAndGetToken(app, 'buyer@example.com')

    const res = await request(app)
      .post('/api/v1/orders')
      .set('Authorization', `Bearer ${token}`)
      .send({ ...VALID_DELIVERY, items: [{ menuId: pizza.id, quantity: 1 }] })

    expect(res.status).toBe(201)
    expect(res.body.data.userId).toBe(userId)
  })

  it('rejects an empty cart', async () => {
    const { app } = buildTestApp()
    const res = await request(app)
      .post('/api/v1/orders')
      .send({ ...VALID_DELIVERY, items: [] })

    expect(res.status).toBe(400)
  })

  it('rejects an order for a menu item that does not exist', async () => {
    const { app } = buildTestApp()
    const res = await request(app)
      .post('/api/v1/orders')
      .send({ ...VALID_DELIVERY, items: [{ menuId: randomUUID(), quantity: 1 }] })

    expect(res.status).toBe(400)
  })

  it('rejects an invalid phone number', async () => {
    const { app, menuRepository } = buildTestApp()
    const pizza = await menuRepository.create(PIZZA_INPUT)

    const res = await request(app)
      .post('/api/v1/orders')
      .send({ ...VALID_DELIVERY, phone: 'abc', items: [{ menuId: pizza.id, quantity: 1 }] })

    expect(res.status).toBe(400)
  })
})

describe('GET /api/v1/orders', () => {
  it('requires authentication', async () => {
    const { app } = buildTestApp()
    const res = await request(app).get('/api/v1/orders')
    expect(res.status).toBe(401)
  })

  it("returns only the requesting user's own orders", async () => {
    const { app, menuRepository } = buildTestApp()
    const pizza = await menuRepository.create(PIZZA_INPUT)
    const userA = await registerUserAndGetToken(app, 'a@example.com')
    const userB = await registerUserAndGetToken(app, 'b@example.com')

    await request(app)
      .post('/api/v1/orders')
      .set('Authorization', `Bearer ${userA.token}`)
      .send({ ...VALID_DELIVERY, items: [{ menuId: pizza.id, quantity: 1 }] })
    await request(app)
      .post('/api/v1/orders')
      .set('Authorization', `Bearer ${userB.token}`)
      .send({ ...VALID_DELIVERY, items: [{ menuId: pizza.id, quantity: 1 }] })

    const res = await request(app)
      .get('/api/v1/orders')
      .set('Authorization', `Bearer ${userA.token}`)

    expect(res.status).toBe(200)
    expect(res.body.data).toHaveLength(1)
    expect(res.body.data[0].userId).toBe(userA.userId)
  })

  it('returns every order for an admin', async () => {
    const { app, menuRepository, userRepository } = buildTestApp()
    const pizza = await menuRepository.create(PIZZA_INPUT)
    const user = await registerUserAndGetToken(app, 'buyer2@example.com')
    await request(app)
      .post('/api/v1/orders')
      .set('Authorization', `Bearer ${user.token}`)
      .send({ ...VALID_DELIVERY, items: [{ menuId: pizza.id, quantity: 1 }] })

    const adminToken = await seedAdminAndGetToken(app, userRepository)
    const res = await request(app).get('/api/v1/orders').set('Authorization', `Bearer ${adminToken}`)

    expect(res.status).toBe(200)
    expect(res.body.data.length).toBeGreaterThanOrEqual(1)
  })
})

describe('GET /api/v1/orders/:id', () => {
  it('is publicly accessible with just the order id', async () => {
    const { app, menuRepository } = buildTestApp()
    const pizza = await menuRepository.create(PIZZA_INPUT)
    const createRes = await request(app)
      .post('/api/v1/orders')
      .send({ ...VALID_DELIVERY, items: [{ menuId: pizza.id, quantity: 1 }] })

    const res = await request(app).get(`/api/v1/orders/${createRes.body.data.id}`)

    expect(res.status).toBe(200)
    expect(res.body.data.customerName).toBe(VALID_DELIVERY.customerName)
    expect(res.body.data.items[0].menuName).toBe(PIZZA_INPUT.name)
  })

  it('returns 404 for an unknown order', async () => {
    const { app } = buildTestApp()
    const res = await request(app).get(`/api/v1/orders/${randomUUID()}`)
    expect(res.status).toBe(404)
  })
})

describe('PATCH /api/v1/orders/:id/status', () => {
  it('rejects non-admin callers', async () => {
    const { app, menuRepository } = buildTestApp()
    const pizza = await menuRepository.create(PIZZA_INPUT)
    const createRes = await request(app)
      .post('/api/v1/orders')
      .send({ ...VALID_DELIVERY, items: [{ menuId: pizza.id, quantity: 1 }] })
    const user = await registerUserAndGetToken(app, 'notadmin@example.com')

    const res = await request(app)
      .patch(`/api/v1/orders/${createRes.body.data.id}/status`)
      .set('Authorization', `Bearer ${user.token}`)
      .send({ status: 'PREPARING' })

    expect(res.status).toBe(403)
  })

  it('allows an admin to advance the order status', async () => {
    const { app, menuRepository, userRepository } = buildTestApp()
    const pizza = await menuRepository.create(PIZZA_INPUT)
    const createRes = await request(app)
      .post('/api/v1/orders')
      .send({ ...VALID_DELIVERY, items: [{ menuId: pizza.id, quantity: 1 }] })
    const adminToken = await seedAdminAndGetToken(app, userRepository)

    const res = await request(app)
      .patch(`/api/v1/orders/${createRes.body.data.id}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'PREPARING' })

    expect(res.status).toBe(200)
    expect(res.body.data.status).toBe('PREPARING')
  })

  it('rejects moving the status backward', async () => {
    const { app, menuRepository, userRepository } = buildTestApp()
    const pizza = await menuRepository.create(PIZZA_INPUT)
    const createRes = await request(app)
      .post('/api/v1/orders')
      .send({ ...VALID_DELIVERY, items: [{ menuId: pizza.id, quantity: 1 }] })
    const adminToken = await seedAdminAndGetToken(app, userRepository)

    await request(app)
      .patch(`/api/v1/orders/${createRes.body.data.id}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'OUT_FOR_DELIVERY' })

    const res = await request(app)
      .patch(`/api/v1/orders/${createRes.body.data.id}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'PREPARING' })

    expect(res.status).toBe(400)
  })

  it('rejects an invalid status value', async () => {
    const { app, menuRepository, userRepository } = buildTestApp()
    const pizza = await menuRepository.create(PIZZA_INPUT)
    const createRes = await request(app)
      .post('/api/v1/orders')
      .send({ ...VALID_DELIVERY, items: [{ menuId: pizza.id, quantity: 1 }] })
    const adminToken = await seedAdminAndGetToken(app, userRepository)

    const res = await request(app)
      .patch(`/api/v1/orders/${createRes.body.data.id}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'CANCELLED' })

    expect(res.status).toBe(400)
  })
})

describe('DELETE /api/v1/orders/:id', () => {
  it('rejects non-admin callers', async () => {
    const { app, menuRepository } = buildTestApp()
    const pizza = await menuRepository.create(PIZZA_INPUT)
    const createRes = await request(app)
      .post('/api/v1/orders')
      .send({ ...VALID_DELIVERY, items: [{ menuId: pizza.id, quantity: 1 }] })
    const user = await registerUserAndGetToken(app, 'notadmin2@example.com')

    const res = await request(app)
      .delete(`/api/v1/orders/${createRes.body.data.id}`)
      .set('Authorization', `Bearer ${user.token}`)

    expect(res.status).toBe(403)
  })

  it('allows an admin to delete an order', async () => {
    const { app, menuRepository, userRepository, orderRepository } = buildTestApp()
    const pizza = await menuRepository.create(PIZZA_INPUT)
    const createRes = await request(app)
      .post('/api/v1/orders')
      .send({ ...VALID_DELIVERY, items: [{ menuId: pizza.id, quantity: 1 }] })
    const adminToken = await seedAdminAndGetToken(app, userRepository)

    const res = await request(app)
      .delete(`/api/v1/orders/${createRes.body.data.id}`)
      .set('Authorization', `Bearer ${adminToken}`)

    expect(res.status).toBe(200)
    expect(await orderRepository.findById(createRes.body.data.id)).toBeNull()
  })

  it('returns 404 for an unknown order', async () => {
    const { app, userRepository } = buildTestApp()
    const adminToken = await seedAdminAndGetToken(app, userRepository)

    const res = await request(app)
      .delete(`/api/v1/orders/${randomUUID()}`)
      .set('Authorization', `Bearer ${adminToken}`)

    expect(res.status).toBe(404)
  })
})

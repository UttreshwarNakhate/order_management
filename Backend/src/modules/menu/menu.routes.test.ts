import { describe, expect, it } from 'vitest'
import request from 'supertest'
import { randomUUID } from 'node:crypto'
import { buildTestApp } from '../../tests/buildTestApp.js'
import { hashPassword } from '../../utils/password.utils.js'

const PIZZA = {
  name: 'Margherita Pizza',
  description: 'Classic.',
  image: 'https://example.com/pizza.jpg',
  price: 14.5,
  category: 'Pizza',
}

const ADMIN_CREDENTIALS = { email: 'admin@example.com', password: 'AdminPass123' }
const USER_CREDENTIALS = { email: 'user@example.com', password: 'UserPass123' }

async function seedAdminAndGetToken(
  app: ReturnType<typeof buildTestApp>['app'],
  userRepository: ReturnType<typeof buildTestApp>['userRepository'],
) {
  const now = new Date()
  userRepository.seed({
    id: randomUUID(),
    name: 'Admin User',
    email: ADMIN_CREDENTIALS.email,
    password: await hashPassword(ADMIN_CREDENTIALS.password),
    role: 'ADMIN',
    createdAt: now,
    updatedAt: now,
  })
  const res = await request(app).post('/api/v1/auth/login').send(ADMIN_CREDENTIALS)
  return res.body.data.accessToken as string
}

async function registerUserAndGetToken(app: ReturnType<typeof buildTestApp>['app']) {
  const res = await request(app)
    .post('/api/v1/auth/register')
    .send({ name: 'Regular User', ...USER_CREDENTIALS })
  return res.body.data.accessToken as string
}

describe('GET /api/v1/menu', () => {
  it('returns an empty list with pagination metadata when nothing is seeded', async () => {
    const { app } = buildTestApp()
    const res = await request(app).get('/api/v1/menu')

    expect(res.status).toBe(200)
    expect(res.body.data).toEqual([])
    expect(res.body.meta).toMatchObject({ page: 1, limit: 20, total: 0 })
  })

  it('lists seeded items without requiring authentication', async () => {
    const { app, menuRepository } = buildTestApp()
    await menuRepository.create(PIZZA)

    const res = await request(app).get('/api/v1/menu')

    expect(res.status).toBe(200)
    expect(res.body.data).toHaveLength(1)
    expect(res.body.data[0].name).toBe(PIZZA.name)
  })

  it('filters by category via query params', async () => {
    const { app, menuRepository } = buildTestApp()
    await menuRepository.create(PIZZA)
    await menuRepository.create({ ...PIZZA, name: 'Salad', category: 'Salads' })

    const res = await request(app).get('/api/v1/menu').query({ category: 'Salads' })

    expect(res.body.data).toHaveLength(1)
    expect(res.body.data[0].category).toBe('Salads')
  })
})

describe('GET /api/v1/menu/:id', () => {
  it('returns a single item', async () => {
    const { app, menuRepository } = buildTestApp()
    const created = await menuRepository.create(PIZZA)

    const res = await request(app).get(`/api/v1/menu/${created.id}`)

    expect(res.status).toBe(200)
    expect(res.body.data.name).toBe(PIZZA.name)
  })

  it('returns 404 for an unknown but valid UUID', async () => {
    const { app } = buildTestApp()
    const res = await request(app).get(`/api/v1/menu/${randomUUID()}`)
    expect(res.status).toBe(404)
  })

  it('returns 400 for a malformed id', async () => {
    const { app } = buildTestApp()
    const res = await request(app).get('/api/v1/menu/not-a-uuid')
    expect(res.status).toBe(400)
  })
})

describe('POST /api/v1/menu', () => {
  it('rejects unauthenticated requests', async () => {
    const { app } = buildTestApp()
    const res = await request(app).post('/api/v1/menu').send(PIZZA)
    expect(res.status).toBe(401)
  })

  it('rejects non-admin users', async () => {
    const { app } = buildTestApp()
    const token = await registerUserAndGetToken(app)

    const res = await request(app)
      .post('/api/v1/menu')
      .set('Authorization', `Bearer ${token}`)
      .send(PIZZA)

    expect(res.status).toBe(403)
  })

  it('allows an admin to create a menu item', async () => {
    const { app, userRepository } = buildTestApp()
    const token = await seedAdminAndGetToken(app, userRepository)

    const res = await request(app)
      .post('/api/v1/menu')
      .set('Authorization', `Bearer ${token}`)
      .send(PIZZA)

    expect(res.status).toBe(201)
    expect(res.body.data.name).toBe(PIZZA.name)
  })

  it('rejects an invalid payload', async () => {
    const { app, userRepository } = buildTestApp()
    const token = await seedAdminAndGetToken(app, userRepository)

    const res = await request(app)
      .post('/api/v1/menu')
      .set('Authorization', `Bearer ${token}`)
      .send({ ...PIZZA, price: -5 })

    expect(res.status).toBe(400)
  })
})

describe('PUT /api/v1/menu/:id', () => {
  it('allows an admin to update a menu item', async () => {
    const { app, menuRepository, userRepository } = buildTestApp()
    const created = await menuRepository.create(PIZZA)
    const token = await seedAdminAndGetToken(app, userRepository)

    const res = await request(app)
      .put(`/api/v1/menu/${created.id}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ price: 20 })

    expect(res.status).toBe(200)
    expect(res.body.data.price).toBe(20)
  })

  it('rejects non-admin users', async () => {
    const { app, menuRepository } = buildTestApp()
    const created = await menuRepository.create(PIZZA)
    const token = await registerUserAndGetToken(app)

    const res = await request(app)
      .put(`/api/v1/menu/${created.id}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ price: 20 })

    expect(res.status).toBe(403)
  })
})

describe('DELETE /api/v1/menu/:id', () => {
  it('allows an admin to delete a menu item', async () => {
    const { app, menuRepository, userRepository } = buildTestApp()
    const created = await menuRepository.create(PIZZA)
    const token = await seedAdminAndGetToken(app, userRepository)

    const res = await request(app)
      .delete(`/api/v1/menu/${created.id}`)
      .set('Authorization', `Bearer ${token}`)

    expect(res.status).toBe(200)
    expect(await menuRepository.findById(created.id)).toBeNull()
  })

  it('rejects non-admin users', async () => {
    const { app, menuRepository } = buildTestApp()
    const created = await menuRepository.create(PIZZA)
    const token = await registerUserAndGetToken(app)

    const res = await request(app)
      .delete(`/api/v1/menu/${created.id}`)
      .set('Authorization', `Bearer ${token}`)

    expect(res.status).toBe(403)
  })
})

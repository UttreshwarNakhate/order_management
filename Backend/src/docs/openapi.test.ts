import { describe, expect, it } from 'vitest'
import request from 'supertest'
import { buildTestApp } from '../tests/buildTestApp.js'

describe('API documentation', () => {
  it('serves the raw OpenAPI document as JSON', async () => {
    const { app } = buildTestApp()
    const res = await request(app).get('/api/docs.json')

    expect(res.status).toBe(200)
    expect(res.body.openapi).toBe('3.1.0')
    expect(res.body.info.title).toBe('Food Delivery Order Management API')
  })

  it('documents every implemented route', async () => {
    const { app } = buildTestApp()
    const res = await request(app).get('/api/docs.json')
    const paths = Object.keys(res.body.paths)

    expect(paths).toEqual(
      expect.arrayContaining([
        '/auth/register',
        '/auth/login',
        '/auth/refresh-token',
        '/auth/logout',
        '/auth/logout-all',
        '/auth/profile',
        '/menu',
        '/menu/{id}',
        '/orders',
        '/orders/{id}',
        '/orders/{id}/status',
      ]),
    )
  })

  it('declares bearer auth as a security scheme', async () => {
    const { app } = buildTestApp()
    const res = await request(app).get('/api/docs.json')

    expect(res.body.components.securitySchemes.bearerAuth).toMatchObject({
      type: 'http',
      scheme: 'bearer',
    })
  })

  it('serves the Swagger UI page', async () => {
    const { app } = buildTestApp()
    const res = await request(app).get('/api/docs/')

    expect(res.status).toBe(200)
    expect(res.text).toContain('swagger-ui')
  })
})

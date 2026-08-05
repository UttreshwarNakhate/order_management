import { describe, expect, it } from 'vitest'
import request from 'supertest'
import { buildTestApp } from './tests/buildTestApp.js'

const { app } = buildTestApp()

describe('createApp', () => {
  it('responds to GET /health with the standard success envelope', async () => {
    const res = await request(app).get('/health')

    expect(res.status).toBe(200)
    expect(res.body).toMatchObject({
      success: true,
      message: 'Service is healthy',
      data: { status: 'ok' },
    })
  })

  it('sets Helmet security headers', async () => {
    const res = await request(app).get('/health')

    expect(res.headers['x-content-type-options']).toBe('nosniff')
    expect(res.headers['x-dns-prefetch-control']).toBeDefined()
  })

  it('allows the configured client origin via CORS', async () => {
    const res = await request(app)
      .get('/health')
      .set('Origin', 'http://localhost:5173')

    expect(res.headers['access-control-allow-origin']).toBe('http://localhost:5173')
    expect(res.headers['access-control-allow-credentials']).toBe('true')
  })

  it('returns a consistent 404 envelope for unmatched routes', async () => {
    const res = await request(app).get('/this-route-does-not-exist')

    expect(res.status).toBe(404)
    expect(res.body).toMatchObject({
      success: false,
      message: expect.stringContaining('this-route-does-not-exist'),
    })
  })

  it('sets rate limit headers on API routes', async () => {
    const res = await request(app).get('/api/health')

    expect(res.headers['ratelimit-limit']).toBeDefined()
  })
})

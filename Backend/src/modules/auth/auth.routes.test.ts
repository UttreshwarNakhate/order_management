import { describe, expect, it } from 'vitest'
import request from 'supertest'
import { buildTestApp } from '../../tests/buildTestApp.js'

const VALID_REGISTER_BODY = {
  name: 'Jordan Lee',
  email: 'jordan@example.com',
  password: 'Password123',
}

function extractCookie(res: request.Response, name: string): string | undefined {
  const raw = res.headers['set-cookie'] as unknown as string[] | undefined
  return raw?.find((c) => c.startsWith(`${name}=`))
}

describe('POST /api/v1/auth/register', () => {
  it('creates an account and sets the refresh token cookie', async () => {
    const { app } = buildTestApp()
    const res = await request(app).post('/api/v1/auth/register').send(VALID_REGISTER_BODY)

    expect(res.status).toBe(201)
    expect(res.body.success).toBe(true)
    expect(res.body.data.user.email).toBe(VALID_REGISTER_BODY.email)
    expect(res.body.data.accessToken).toEqual(expect.any(String))
    expect(res.body.data.user).not.toHaveProperty('password')

    const cookie = extractCookie(res, 'refreshToken')
    expect(cookie).toBeDefined()
    expect(cookie).toContain('HttpOnly')
  })

  it('rejects a weak password with a validation error', async () => {
    const { app } = buildTestApp()
    const res = await request(app)
      .post('/api/v1/auth/register')
      .send({ ...VALID_REGISTER_BODY, password: 'weak' })

    expect(res.status).toBe(400)
    expect(res.body.success).toBe(false)
  })

  it('rejects a duplicate email with 409', async () => {
    const { app } = buildTestApp()
    await request(app).post('/api/v1/auth/register').send(VALID_REGISTER_BODY)
    const res = await request(app).post('/api/v1/auth/register').send(VALID_REGISTER_BODY)

    expect(res.status).toBe(409)
  })
})

describe('POST /api/v1/auth/login', () => {
  it('logs in with correct credentials', async () => {
    const { app } = buildTestApp()
    await request(app).post('/api/v1/auth/register').send(VALID_REGISTER_BODY)

    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: VALID_REGISTER_BODY.email, password: VALID_REGISTER_BODY.password })

    expect(res.status).toBe(200)
    expect(res.body.data.accessToken).toEqual(expect.any(String))
  })

  it('rejects incorrect credentials with 401', async () => {
    const { app } = buildTestApp()
    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'nobody@example.com', password: 'WrongPassword1' })

    expect(res.status).toBe(401)
    expect(res.body.success).toBe(false)
  })
})

describe('GET /api/v1/auth/profile', () => {
  it('returns the profile for a valid access token', async () => {
    const { app } = buildTestApp()
    const registerRes = await request(app).post('/api/v1/auth/register').send(VALID_REGISTER_BODY)
    const accessToken: string = registerRes.body.data.accessToken

    const res = await request(app)
      .get('/api/v1/auth/profile')
      .set('Authorization', `Bearer ${accessToken}`)

    expect(res.status).toBe(200)
    expect(res.body.data.email).toBe(VALID_REGISTER_BODY.email)
  })

  it('rejects a request with no Authorization header', async () => {
    const { app } = buildTestApp()
    const res = await request(app).get('/api/v1/auth/profile')

    expect(res.status).toBe(401)
  })

  it('rejects a malformed access token', async () => {
    const { app } = buildTestApp()
    const res = await request(app)
      .get('/api/v1/auth/profile')
      .set('Authorization', 'Bearer not-a-real-token')

    expect(res.status).toBe(401)
  })
})

describe('POST /api/v1/auth/refresh-token', () => {
  it('issues a new access token using the refresh cookie', async () => {
    const { app } = buildTestApp()
    const registerRes = await request(app).post('/api/v1/auth/register').send(VALID_REGISTER_BODY)
    const cookie = extractCookie(registerRes, 'refreshToken')!

    const res = await request(app).post('/api/v1/auth/refresh-token').set('Cookie', cookie)

    expect(res.status).toBe(200)
    expect(res.body.data.accessToken).toEqual(expect.any(String))
    // A new refresh token cookie should be set too (rotation).
    expect(extractCookie(res, 'refreshToken')).toBeDefined()
  })

  it('rejects when no refresh token cookie is present', async () => {
    const { app } = buildTestApp()
    const res = await request(app).post('/api/v1/auth/refresh-token')

    expect(res.status).toBe(401)
  })

  it('rejects reuse of an already-rotated refresh token', async () => {
    const { app } = buildTestApp()
    const registerRes = await request(app).post('/api/v1/auth/register').send(VALID_REGISTER_BODY)
    const cookie = extractCookie(registerRes, 'refreshToken')!

    await request(app).post('/api/v1/auth/refresh-token').set('Cookie', cookie)
    const secondAttempt = await request(app).post('/api/v1/auth/refresh-token').set('Cookie', cookie)

    expect(secondAttempt.status).toBe(401)
  })
})

describe('POST /api/v1/auth/logout', () => {
  it('clears the refresh cookie and revokes the token', async () => {
    const { app } = buildTestApp()
    const registerRes = await request(app).post('/api/v1/auth/register').send(VALID_REGISTER_BODY)
    const cookie = extractCookie(registerRes, 'refreshToken')!

    const logoutRes = await request(app).post('/api/v1/auth/logout').set('Cookie', cookie)
    expect(logoutRes.status).toBe(200)

    const refreshAfterLogout = await request(app)
      .post('/api/v1/auth/refresh-token')
      .set('Cookie', cookie)
    expect(refreshAfterLogout.status).toBe(401)
  })
})

describe('POST /api/v1/auth/logout-all', () => {
  it('requires authentication', async () => {
    const { app } = buildTestApp()
    const res = await request(app).post('/api/v1/auth/logout-all')
    expect(res.status).toBe(401)
  })

  it('revokes every session for the authenticated user', async () => {
    const { app } = buildTestApp()
    const registerRes = await request(app).post('/api/v1/auth/register').send(VALID_REGISTER_BODY)
    const accessToken: string = registerRes.body.data.accessToken
    const cookie = extractCookie(registerRes, 'refreshToken')!

    const res = await request(app)
      .post('/api/v1/auth/logout-all')
      .set('Authorization', `Bearer ${accessToken}`)
    expect(res.status).toBe(200)

    const refreshAfter = await request(app).post('/api/v1/auth/refresh-token').set('Cookie', cookie)
    expect(refreshAfter.status).toBe(401)
  })
})

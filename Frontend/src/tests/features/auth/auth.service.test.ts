import { afterEach, describe, expect, it } from 'vitest'
import { registerAuthHandlers } from '@/services/axios'
import { authService } from '@/features/auth/services/auth.service'
import { DEMO_CREDENTIALS } from '@/mocks/authDb'

afterEach(() => {
  // Reset the axios auth seam between tests so they don't leak into
  // each other.
  registerAuthHandlers({
    getAccessToken: () => null,
    refreshAccessToken: async () => null,
    onAuthFailure: () => {},
  })
})

describe('authService.login', () => {
  it('logs in with valid credentials and returns a user and tokens', async () => {
    const { user, tokens } = await authService.login(DEMO_CREDENTIALS)
    expect(user.email).toBe(DEMO_CREDENTIALS.email)
    expect(tokens.accessToken).toMatch(/^at_/)
    expect(tokens.refreshToken).toMatch(/^rt_/)
  })

  it('rejects invalid credentials with a 401', async () => {
    await expect(
      authService.login({ email: DEMO_CREDENTIALS.email, password: 'wrong-password' }),
    ).rejects.toMatchObject({ status: 401 })
  })
})

describe('authService.refreshToken', () => {
  it('exchanges a valid refresh token for a new token pair', async () => {
    const { tokens } = await authService.login(DEMO_CREDENTIALS)
    const rotated = await authService.refreshToken(tokens.refreshToken)
    expect(rotated.accessToken).toMatch(/^at_/)
    expect(rotated.refreshToken).not.toBe(tokens.refreshToken)
  })

  it('rejects an already-used (rotated away) refresh token', async () => {
    const { tokens } = await authService.login(DEMO_CREDENTIALS)
    await authService.refreshToken(tokens.refreshToken) // consumes it
    await expect(authService.refreshToken(tokens.refreshToken)).rejects.toMatchObject({
      status: 401,
    })
  })

  it('rejects an unknown refresh token', async () => {
    await expect(authService.refreshToken('rt_not_real')).rejects.toMatchObject({ status: 401 })
  })
})

describe('authService.getCurrentUser', () => {
  it('rejects with 401 when there is no access token attached', async () => {
    await expect(authService.getCurrentUser()).rejects.toMatchObject({ status: 401 })
  })

  it('returns the user when a valid access token is attached', async () => {
    const { tokens } = await authService.login(DEMO_CREDENTIALS)
    registerAuthHandlers({
      getAccessToken: () => tokens.accessToken,
      refreshAccessToken: async () => null,
      onAuthFailure: () => {},
    })

    const user = await authService.getCurrentUser()
    expect(user.email).toBe(DEMO_CREDENTIALS.email)
  })
})

describe('authService.logout', () => {
  it('resolves even when called with a null refresh token', async () => {
    await expect(authService.logout(null)).resolves.toBeUndefined()
  })
})

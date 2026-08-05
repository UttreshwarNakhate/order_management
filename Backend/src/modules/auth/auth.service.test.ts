import { beforeEach, describe, expect, it } from 'vitest'
import { AuthService } from './auth.service.js'
import { FakeUserRepository } from '../../tests/fakes/user.repository.fake.js'
import { FakeRefreshTokenRepository } from '../../tests/fakes/refreshToken.repository.fake.js'
import { verifyAccessToken, verifyRefreshToken } from '../../utils/jwt.utils.js'
import { AuthenticationError, ConflictError, NotFoundError } from '../../shared/errors/index.js'

function buildService() {
  const userRepository = new FakeUserRepository()
  const refreshTokenRepository = new FakeRefreshTokenRepository()
  const service = new AuthService(userRepository, refreshTokenRepository)
  return { service, userRepository, refreshTokenRepository }
}

const VALID_REGISTER_INPUT = {
  name: 'Jordan Lee',
  email: 'jordan@example.com',
  password: 'Password123',
}

describe('AuthService.register', () => {
  it('creates a user and returns a valid token pair', async () => {
    const { service } = buildService()
    const result = await service.register(VALID_REGISTER_INPUT)

    expect(result.user.email).toBe(VALID_REGISTER_INPUT.email)
    expect(result.user).not.toHaveProperty('password')

    const accessPayload = verifyAccessToken(result.tokens.accessToken)
    expect(accessPayload.sub).toBe(result.user.id)
    expect(accessPayload.role).toBe('USER')

    const refreshPayload = verifyRefreshToken(result.tokens.refreshToken)
    expect(refreshPayload.sub).toBe(result.user.id)
  })

  it('rejects registration with an already-used email', async () => {
    const { service } = buildService()
    await service.register(VALID_REGISTER_INPUT)

    await expect(service.register(VALID_REGISTER_INPUT)).rejects.toThrow(ConflictError)
  })

  it('never stores the plaintext password', async () => {
    const { service, userRepository } = buildService()
    await service.register(VALID_REGISTER_INPUT)

    const stored = await userRepository.findByEmail(VALID_REGISTER_INPUT.email)
    expect(stored?.password).not.toBe(VALID_REGISTER_INPUT.password)
  })
})

describe('AuthService.login', () => {
  it('logs in with correct credentials', async () => {
    const { service } = buildService()
    await service.register(VALID_REGISTER_INPUT)

    const result = await service.login({
      email: VALID_REGISTER_INPUT.email,
      password: VALID_REGISTER_INPUT.password,
    })
    expect(result.user.email).toBe(VALID_REGISTER_INPUT.email)
  })

  it('rejects an unknown email', async () => {
    const { service } = buildService()
    await expect(
      service.login({ email: 'nobody@example.com', password: 'whatever' }),
    ).rejects.toThrow(AuthenticationError)
  })

  it('rejects an incorrect password', async () => {
    const { service } = buildService()
    await service.register(VALID_REGISTER_INPUT)

    await expect(
      service.login({ email: VALID_REGISTER_INPUT.email, password: 'WrongPassword1' }),
    ).rejects.toThrow(AuthenticationError)
  })
})

describe('AuthService.refresh', () => {
  it('rotates the refresh token and issues a valid new access token', async () => {
    const { service } = buildService()
    const { user, tokens } = await service.register(VALID_REGISTER_INPUT)

    const rotated = await service.refresh(tokens.refreshToken)

    // The refresh token always changes (it carries a unique jti). The
    // access token's *validity* is what matters, not string identity —
    // two tokens issued for the same user within the same second are
    // legitimately byte-for-byte identical JWTs (same payload + iat),
    // so asserting string inequality here would be asserting the wrong
    // property.
    expect(rotated.refreshToken).not.toBe(tokens.refreshToken)
    const accessPayload = verifyAccessToken(rotated.accessToken)
    expect(accessPayload.sub).toBe(user.id)
  })

  it('rejects reuse of an already-rotated refresh token', async () => {
    const { service } = buildService()
    const { tokens } = await service.register(VALID_REGISTER_INPUT)

    await service.refresh(tokens.refreshToken) // first use rotates it
    await expect(service.refresh(tokens.refreshToken)).rejects.toThrow(AuthenticationError)
  })

  it('revokes every session for the user when a reused token is detected', async () => {
    const { service } = buildService()
    const { tokens } = await service.register(VALID_REGISTER_INPUT)

    const rotated = await service.refresh(tokens.refreshToken)
    await service.refresh(tokens.refreshToken).catch(() => undefined) // triggers mass revocation

    // The token from the *legitimate* rotation should now also be dead.
    await expect(service.refresh(rotated.refreshToken)).rejects.toThrow(AuthenticationError)
  })

  it('rejects a garbage token', async () => {
    const { service } = buildService()
    await expect(service.refresh('not-a-real-token')).rejects.toThrow(AuthenticationError)
  })
})

describe('AuthService.logout', () => {
  it('revokes the refresh token so it can no longer be used', async () => {
    const { service } = buildService()
    const { tokens } = await service.register(VALID_REGISTER_INPUT)

    await service.logout(tokens.refreshToken)

    await expect(service.refresh(tokens.refreshToken)).rejects.toThrow(AuthenticationError)
  })

  it('does not throw for an already-invalid token (idempotent)', async () => {
    const { service } = buildService()
    await expect(service.logout('garbage')).resolves.toBeUndefined()
  })
})

describe('AuthService.logoutAllDevices', () => {
  it('revokes every refresh token for the user', async () => {
    const { service } = buildService()
    const { user, tokens: firstSession } = await service.register(VALID_REGISTER_INPUT)
    const secondSession = await service.login({
      email: VALID_REGISTER_INPUT.email,
      password: VALID_REGISTER_INPUT.password,
    })

    await service.logoutAllDevices(user.id)

    await expect(service.refresh(firstSession.refreshToken)).rejects.toThrow(AuthenticationError)
    await expect(service.refresh(secondSession.tokens.refreshToken)).rejects.toThrow(
      AuthenticationError,
    )
  })
})

describe('AuthService.getProfile', () => {
  let authState: Awaited<ReturnType<AuthService['register']>>
  let service: AuthService

  beforeEach(async () => {
    const built = buildService()
    service = built.service
    authState = await service.register(VALID_REGISTER_INPUT)
  })

  it('returns the public profile for a known user', async () => {
    const profile = await service.getProfile(authState.user.id)
    expect(profile.email).toBe(VALID_REGISTER_INPUT.email)
    expect(profile).not.toHaveProperty('password')
  })

  it('throws NotFoundError for an unknown user id', async () => {
    await expect(service.getProfile('does-not-exist')).rejects.toThrow(NotFoundError)
  })
})

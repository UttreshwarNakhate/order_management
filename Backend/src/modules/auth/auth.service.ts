import { randomUUID } from 'node:crypto'
import type { IUserRepository } from '../../interfaces/user-repository.interface.js'
import type { IRefreshTokenRepository } from '../../interfaces/refresh-token-repository.interface.js'
import { AuthenticationError, ConflictError, NotFoundError } from '../../shared/errors/index.js'
import { comparePassword, hashPassword } from '../../utils/password.utils.js'
import { hashToken } from '../../utils/token.utils.js'
import { parseDurationMs } from '../../utils/duration.utils.js'
import {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
} from '../../utils/jwt.utils.js'
import { env } from '../../config/env.js'
import { toPublicUser, type PublicUser } from '../../types/user.types.js'
import type { LoginInput, RegisterInput } from './auth.schema.js'

export interface AuthTokens {
  accessToken: string
  refreshToken: string
}

export interface AuthResult {
  user: PublicUser
  tokens: AuthTokens
}


export class AuthService {
  constructor(
    private readonly userRepository: IUserRepository,
    private readonly refreshTokenRepository: IRefreshTokenRepository,
  ) {}

  async register(input: RegisterInput): Promise<AuthResult> {
    const existing = await this.userRepository.findByEmail(input.email)
    if (existing) {
      throw new ConflictError('An account with this email already exists')
    }

    const passwordHash = await hashPassword(input.password)
    const user = await this.userRepository.create({
      name: input.name,
      email: input.email,
      password: passwordHash,
    })

    const tokens = await this.issueTokenPair(user.id, user.role)
    return { user: toPublicUser(user), tokens }
  }

  async login(input: LoginInput): Promise<AuthResult> {
    const user = await this.userRepository.findByEmail(input.email)
    // Deliberately generic message for both "no such user" and "wrong
    // password" — distinguishing the two lets an attacker enumerate
    // registered email addresses.
    if (!user || !(await comparePassword(input.password, user.password))) {
      throw new AuthenticationError('Invalid email or password')
    }

    const tokens = await this.issueTokenPair(user.id, user.role)
    return { user: toPublicUser(user), tokens }
  }

  async refresh(rawRefreshToken: string): Promise<AuthTokens> {
    const payload = verifyRefreshToken(rawRefreshToken)
    const stored = await this.refreshTokenRepository.findById(payload.jti)

    if (!stored || stored.token !== hashToken(rawRefreshToken)) {
      throw new AuthenticationError('Invalid refresh token')
    }

    if (stored.revoked) {
      // A revoked token being presented again means either the user
      // rotated past it normally (and an old copy leaked/was retried),
      // or it was stolen and is being replayed. Either way, the safe
      // response is to kill every session for this user and force a
      // fresh login.
      await this.refreshTokenRepository.revokeAllForUser(stored.userId)
      throw new AuthenticationError('Refresh token has already been used. Please log in again.')
    }

    if (stored.expiresAt.getTime() < Date.now()) {
      throw new AuthenticationError('Refresh token has expired')
    }

    const user = await this.userRepository.findById(stored.userId)
    if (!user) {
      throw new AuthenticationError('Account no longer exists')
    }

    await this.refreshTokenRepository.revoke(stored.id)
    return this.issueTokenPair(user.id, user.role)
  }

  async logout(rawRefreshToken: string): Promise<void> {
    try {
      const payload = verifyRefreshToken(rawRefreshToken)
      await this.refreshTokenRepository.revoke(payload.jti)
    } catch {
      // Logout is idempotent from the client's point of view — an
      // already-invalid/expired token still results in "logged out".
    }
  }

  async logoutAllDevices(userId: string): Promise<void> {
    await this.refreshTokenRepository.revokeAllForUser(userId)
  }

  async getProfile(userId: string): Promise<PublicUser> {
    const user = await this.userRepository.findById(userId)
    if (!user) {
      throw new NotFoundError('User not found')
    }
    return toPublicUser(user)
  }

  private async issueTokenPair(userId: string, role: 'USER' | 'ADMIN'): Promise<AuthTokens> {
    const jti = randomUUID()
    const refreshToken = generateRefreshToken({ sub: userId, jti })

    await this.refreshTokenRepository.create({
      id: jti,
      userId,
      token: hashToken(refreshToken),
      expiresAt: new Date(Date.now() + parseDurationMs(env.JWT_REFRESH_EXPIRES_IN)),
    })

    const accessToken = generateAccessToken({ sub: userId, role })
    return { accessToken, refreshToken }
  }
}

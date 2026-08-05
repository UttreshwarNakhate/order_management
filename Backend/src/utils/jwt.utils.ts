import jwt, { type JwtPayload, type SignOptions } from 'jsonwebtoken'
import { env } from '../config/env.js'
import { AuthenticationError } from '../shared/errors/index.js'
import type { Role } from '../types/user.types.js'

export interface AccessTokenPayload {
  sub: string
  role: Role
}

export interface RefreshTokenPayload {
  sub: string
  /** Matches the RefreshToken row's id — links this JWT to its DB record. */
  jti: string
}

// JWT_EXPIRES_IN / JWT_REFRESH_EXPIRES_IN are validated against a
// duration-string pattern in config/env.ts (e.g. "15m", "7d"), so this
// assertion is backed by a runtime check at startup, not just assumed.
const accessTokenOptions: SignOptions = {
  expiresIn: env.JWT_EXPIRES_IN as SignOptions['expiresIn'],
}
const refreshTokenOptions: SignOptions = {
  expiresIn: env.JWT_REFRESH_EXPIRES_IN as SignOptions['expiresIn'],
}

export function generateAccessToken(payload: AccessTokenPayload): string {
  return jwt.sign(payload, env.JWT_SECRET, accessTokenOptions)
}

export function generateRefreshToken(payload: RefreshTokenPayload): string {
  return jwt.sign(payload, env.JWT_REFRESH_SECRET, refreshTokenOptions)
}

function isRecordPayload(payload: JwtPayload | string): payload is JwtPayload {
  return typeof payload !== 'string'
}

export function verifyAccessToken(token: string): AccessTokenPayload {
  try {
    const decoded = jwt.verify(token, env.JWT_SECRET)
    if (!isRecordPayload(decoded) || typeof decoded.sub !== 'string' || typeof decoded.role !== 'string') {
      throw new AuthenticationError('Invalid access token')
    }
    return { sub: decoded.sub, role: decoded.role as Role }
  } catch (error) {
    if (error instanceof AuthenticationError) throw error
    throw new AuthenticationError('Invalid or expired access token')
  }
}

export function verifyRefreshToken(token: string): RefreshTokenPayload {
  try {
    const decoded = jwt.verify(token, env.JWT_REFRESH_SECRET)
    if (!isRecordPayload(decoded) || typeof decoded.sub !== 'string' || typeof decoded.jti !== 'string') {
      throw new AuthenticationError('Invalid refresh token')
    }
    return { sub: decoded.sub, jti: decoded.jti }
  } catch (error) {
    if (error instanceof AuthenticationError) throw error
    throw new AuthenticationError('Invalid or expired refresh token')
  }
}

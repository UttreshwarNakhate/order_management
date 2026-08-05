import type { RefreshToken } from '../types/refreshToken.types.js'

export interface CreateRefreshTokenInput {
  id: string
  userId: string
  /** Already-hashed token — see utils/token.utils.ts. */
  token: string
  expiresAt: Date
}

export interface IRefreshTokenRepository {
  create(data: CreateRefreshTokenInput): Promise<RefreshToken>
  findById(id: string): Promise<RefreshToken | null>
  revoke(id: string): Promise<void>
  revokeAllForUser(userId: string): Promise<void>
}

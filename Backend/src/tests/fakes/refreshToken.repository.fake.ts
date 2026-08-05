import type {
  CreateRefreshTokenInput,
  IRefreshTokenRepository,
} from '../../interfaces/refresh-token-repository.interface.js'
import type { RefreshToken } from '../../types/refreshToken.types.js'

export class FakeRefreshTokenRepository implements IRefreshTokenRepository {
  private tokens = new Map<string, RefreshToken>()

  async create(data: CreateRefreshTokenInput): Promise<RefreshToken> {
    const token: RefreshToken = {
      id: data.id,
      userId: data.userId,
      token: data.token,
      expiresAt: data.expiresAt,
      revoked: false,
      createdAt: new Date(),
    }
    this.tokens.set(token.id, token)
    return Promise.resolve(token)
  }

  async findById(id: string): Promise<RefreshToken | null> {
    return Promise.resolve(this.tokens.get(id) ?? null)
  }

  async revoke(id: string): Promise<void> {
    const token = this.tokens.get(id)
    if (token) this.tokens.set(id, { ...token, revoked: true })
    return Promise.resolve()
  }

  async revokeAllForUser(userId: string): Promise<void> {
    for (const token of this.tokens.values()) {
      if (token.userId === userId) {
        this.tokens.set(token.id, { ...token, revoked: true })
      }
    }
    return Promise.resolve()
  }
}

import type { PrismaClient } from '../../../generated/prisma/client.js'
import type {
  CreateRefreshTokenInput,
  IRefreshTokenRepository,
} from '../../interfaces/refresh-token-repository.interface.js'
import type { RefreshToken } from '../../types/refreshToken.types.js'

/**
 * NOTE: same caveat as users.repository.ts — untestable in this
 * sandbox until `prisma generate` has been run with real internet
 * access. Written directly against Prisma Client's documented API.
 */
export class PrismaRefreshTokenRepository implements IRefreshTokenRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async create(data: CreateRefreshTokenInput): Promise<RefreshToken> {
    return this.prisma.refreshToken.create({
      data: {
        id: data.id,
        userId: data.userId,
        token: data.token,
        expiresAt: data.expiresAt,
      },
    })
  }

  async findById(id: string): Promise<RefreshToken | null> {
    return this.prisma.refreshToken.findUnique({ where: { id } })
  }

  async revoke(id: string): Promise<void> {
    await this.prisma.refreshToken.update({
      where: { id },
      data: { revoked: true },
    })
  }

  async revokeAllForUser(userId: string): Promise<void> {
    await this.prisma.refreshToken.updateMany({
      where: { userId, revoked: false },
      data: { revoked: true },
    })
  }
}

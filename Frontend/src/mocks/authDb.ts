import type { User } from '@/features/auth/types/auth.types'

/**
 * Dev-only mock auth backend. Access tokens expire quickly (15s) on
 * purpose — long enough for a demo click-through, short enough that
 * the automatic-refresh flow actually fires during normal use instead
 * of only in theory. A real backend would use ~15 minutes.
 */
const ACCESS_TOKEN_TTL_MS = 15_000

const SEEDED_USER: User = {
  id: 'usr_demo',
  name: 'Jordan Lee',
  email: 'demo@example.com',
  roles: ['customer'],
}

const SEEDED_PASSWORD = 'password123'

interface AccessTokenRecord {
  userId: string
  expiresAt: number
}

const accessTokens = new Map<string, AccessTokenRecord>()
const refreshTokens = new Map<string, string>() // refreshToken -> userId

function randomToken(prefix: string): string {
  return `${prefix}_${Math.random().toString(36).slice(2)}${Math.random().toString(36).slice(2)}`
}

function issueTokens(userId: string) {
  const accessToken = randomToken('at')
  const refreshToken = randomToken('rt')
  accessTokens.set(accessToken, { userId, expiresAt: Date.now() + ACCESS_TOKEN_TTL_MS })
  refreshTokens.set(refreshToken, userId)
  return { accessToken, refreshToken }
}

export const mockAuthDb = {
  login(email: string, password: string) {
    if (email.toLowerCase() !== SEEDED_USER.email || password !== SEEDED_PASSWORD) {
      return null
    }
    return { user: SEEDED_USER, tokens: issueTokens(SEEDED_USER.id) }
  },

  /** Rotates the refresh token on every use (invalidates the old one). */
  refresh(refreshToken: string) {
    const userId = refreshTokens.get(refreshToken)
    if (!userId) return null

    refreshTokens.delete(refreshToken)
    return issueTokens(userId)
  },

  logout(refreshToken: string) {
    refreshTokens.delete(refreshToken)
  },

  getUserForAccessToken(accessToken: string): User | null {
    const record = accessTokens.get(accessToken)
    if (!record) return null

    if (Date.now() > record.expiresAt) {
      accessTokens.delete(accessToken)
      return null
    }

    return record.userId === SEEDED_USER.id ? SEEDED_USER : null
  },
}

export const DEMO_CREDENTIALS = { email: SEEDED_USER.email, password: SEEDED_PASSWORD }

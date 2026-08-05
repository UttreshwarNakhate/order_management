export interface RefreshToken {
  id: string
  userId: string
  /** SHA-256 hash of the actual token — the raw token is never stored. */
  token: string
  expiresAt: Date
  revoked: boolean
  createdAt: Date
}

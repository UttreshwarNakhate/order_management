import { createHash } from 'node:crypto'

/**
 * Refresh tokens are hashed before being stored (the same principle as
 * password hashing): if the database were ever read by an attacker,
 * they'd get hashes that are useless without the original JWT, not
 * live, directly usable session tokens. SHA-256 (not bcrypt) is
 * appropriate here — unlike passwords, refresh tokens are already
 * high-entropy random-looking strings, so there's no offline
 * brute-force risk to slow down; we just need a fast, deterministic
 * lookup key.
 */
export function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex')
}

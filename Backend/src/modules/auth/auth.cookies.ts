import type { CookieOptions } from 'express'
import { env, isProduction } from '../../config/env.js'
import { parseDurationMs } from '../../utils/duration.utils.js'

export const REFRESH_TOKEN_COOKIE = 'refreshToken'

/**
 * httpOnly so client-side JS can never read it (the whole point of
 * keeping the refresh token out of localStorage), scoped to the auth
 * routes that actually need it (refresh/logout), and `sameSite: 'lax'`
 * in dev since the frontend and this API share the same site
 * (`localhost`, different ports) — production would use `'none'` +
 * `secure: true` for a genuinely cross-origin deployment.
 */
export function refreshTokenCookieOptions(): CookieOptions {
  return {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? 'none' : 'lax',
    path: '/api/v1/auth',
    maxAge: parseDurationMs(env.JWT_REFRESH_EXPIRES_IN),
    signed: true,
  }
}

export function clearRefreshTokenCookieOptions(): CookieOptions {
  const { maxAge: _maxAge, ...rest } = refreshTokenCookieOptions()
  return rest
}

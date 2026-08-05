import type { NextFunction, Request, Response } from 'express'
import { verifyAccessToken } from '../utils/jwt.utils.js'

/**
 * Used on routes that behave differently for logged-in vs. anonymous
 * callers (order creation: attach `userId` if authenticated, allow
 * guest checkout otherwise) without making authentication mandatory.
 * Unlike `authenticate`, an invalid or missing token is simply
 * ignored rather than rejected.
 */
export function optionalAuthenticate(req: Request, _res: Response, next: NextFunction): void {
  const header = req.headers.authorization

  if (header?.startsWith('Bearer ')) {
    try {
      req.user = verifyAccessToken(header.slice('Bearer '.length))
    } catch {
      // Invalid/expired token on an optional-auth route: proceed as
      // an anonymous request rather than failing it.
    }
  }

  next()
}

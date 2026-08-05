import type { NextFunction, Request, Response } from 'express'
import { AuthenticationError, AuthorizationError } from '../shared/errors/index.js'
import type { Role } from '../types/user.types.js'

/**
 * `authorize('ADMIN')` — or `authorize('ADMIN', 'USER')` for multiple
 * allowed roles. Must run after `authenticate`, which is what
 * populates `req.user`. Written against a `Role[]` list rather than a
 * single role from the start, so adding new roles later doesn't
 * require touching this middleware.
 */
export function authorize(...allowedRoles: Role[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      throw new AuthenticationError('Authentication required')
    }

    if (!allowedRoles.includes(req.user.role)) {
      throw new AuthorizationError('You do not have permission to perform this action')
    }

    next()
  }
}

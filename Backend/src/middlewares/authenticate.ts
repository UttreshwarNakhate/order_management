import type { NextFunction, Request, Response } from 'express'
import { verifyAccessToken } from '../utils/jwt.utils.js'
import { AuthenticationError } from '../shared/errors/index.js'

export function authenticate(req: Request, _res: Response, next: NextFunction): void {
  const header = req.headers.authorization

  if (!header?.startsWith('Bearer ')) {
    throw new AuthenticationError('Authentication required')
  }

  const token = header.slice('Bearer '.length)
  req.user = verifyAccessToken(token) // throws AuthenticationError itself if invalid/expired
  next()
}

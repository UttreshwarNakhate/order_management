import type { AccessTokenPayload } from '../utils/jwt.utils.js'

declare global {
  namespace Express {
    interface Request {
      user?: AccessTokenPayload
    }
  }
}

export {}

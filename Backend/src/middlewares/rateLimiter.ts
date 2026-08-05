import rateLimit from 'express-rate-limit'
import { errorResponse } from '../utils/formatResponse.js'

const FIFTEEN_MINUTES_MS = 15 * 60 * 1000

/** Applied to the whole API. */
export const apiRateLimiter = rateLimit({
  windowMs: FIFTEEN_MINUTES_MS,
  limit: 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: errorResponse('Too many requests. Please try again later.'),
})

/**
 * Applied only to auth endpoints (login/register/refresh) — much
 * stricter, since these are the routes most worth protecting against
 * brute-force and credential-stuffing attempts.
 */
export const authRateLimiter = rateLimit({
  windowMs: FIFTEEN_MINUTES_MS,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: errorResponse('Too many attempts. Please try again later.'),
})

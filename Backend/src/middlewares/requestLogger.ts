import morgan from 'morgan'
import type { RequestHandler } from 'express'
import { isProduction } from '../config/env.js'
import { logger } from '../utils/logger.js'

/**
 * Development: Morgan's human-readable "dev" format, straight to
 * stdout. Production: structured JSON per request line via the same
 * `logger` used everywhere else in the app, so request logs land in
 * the same aggregation pipeline as application logs.
 */
export const requestLogger: RequestHandler = isProduction
  ? morgan('combined', {
      stream: {
        write: (message: string) => logger.info(message.trim()),
      },
    })
  : morgan('dev')

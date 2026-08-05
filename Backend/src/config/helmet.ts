import helmet from 'helmet'

/**
 * Helmet's defaults are sound for a pure JSON API. Content-Security-
 * Policy is disabled here because it's meaningful only for responses
 * that render HTML/scripts — this API never does, and a default CSP
 * can otherwise interfere with tools like Swagger UI if that's served
 * from the same app.
 */
export const helmetMiddleware = helmet({
  contentSecurityPolicy: false,
})

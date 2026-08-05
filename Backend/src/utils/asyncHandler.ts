import type { NextFunction, Request, Response } from 'express'

type AsyncRouteHandler = (
  req: Request,
  res: Response,
  next: NextFunction,
) => Promise<unknown>

/**
 * Wraps an async route handler so a rejected promise is forwarded to
 * Express's error-handling middleware via `next(error)`.
 *
 * Note: `express-async-errors` (imported once in `app.ts`) already
 * patches Express to do this automatically for every route, so this
 * wrapper isn't strictly load-bearing — routes in this codebase use it
 * anyway for explicitness (a reader can see error propagation is
 * intentional, not just relying on a global monkey-patch) and so the
 * pattern survives untouched if `express-async-errors` is ever
 * removed.
 */
export function asyncHandler(handler: AsyncRouteHandler) {
  return (req: Request, res: Response, next: NextFunction): void => {
    handler(req, res, next).catch(next)
  }
}

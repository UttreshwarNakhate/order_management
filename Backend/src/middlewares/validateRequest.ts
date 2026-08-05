import type { NextFunction, Request, Response } from 'express'
import type { ZodType } from 'zod'

interface ValidationSchemas {
  body?: ZodType
  params?: ZodType
  query?: ZodType
}

/**
 * Validates `req.body` / `req.params` / `req.query` against the given
 * Zod schemas and replaces each with its parsed (and thus coerced /
 * defaulted) result. Any validation failure throws a `ZodError`, which
 * the global `errorHandler` already knows how to turn into a
 * consistent 400 response — so this middleware stays a thin adapter
 * rather than duplicating error-formatting logic.
 */
export function validateRequest(schemas: ValidationSchemas) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (schemas.body) {
      req.body = schemas.body.parse(req.body)
    }
    if (schemas.params) {
      req.params = schemas.params.parse(req.params) as typeof req.params
    }
    if (schemas.query) {
      req.query = schemas.query.parse(req.query) as typeof req.query
    }
    next()
  }
}

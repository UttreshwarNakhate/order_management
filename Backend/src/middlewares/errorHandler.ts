import type { NextFunction, Request, Response } from 'express'
import { ZodError } from 'zod'
import { AppError } from '../shared/errors/index.js'
import { errorResponse } from '../utils/formatResponse.js'
import { logger } from '../utils/logger.js'
import { isProduction } from '../config/env.js'

/**
 * Shape of Prisma's `PrismaClientKnownRequestError`, duck-typed rather
 * than imported from the generated client. This middleware is generic
 * cross-cutting infrastructure — it shouldn't have a hard compile-time
 * dependency on a specific ORM's generated types. The shape below is
 * stable across Prisma versions and matches what's actually thrown at
 * runtime.
 */
interface PrismaKnownRequestError extends Error {
  code: string
  meta?: { target?: unknown }
}

function isPrismaKnownRequestError(err: unknown): err is PrismaKnownRequestError {
  return (
    err instanceof Error &&
    err.name === 'PrismaClientKnownRequestError' &&
    typeof (err as { code?: unknown }).code === 'string'
  )
}

/**
 * Maps a subset of Prisma's known request errors to a (statusCode,
 * message) pair. Anything not listed here falls through to a generic
 * 500 — we deliberately don't try to translate every Prisma error
 * code, only the ones a client can meaningfully act on.
 */
function mapPrismaError(
  error: PrismaKnownRequestError,
): { statusCode: number; message: string } | null {
  switch (error.code) {
    case 'P2002': {
      const target = Array.isArray(error.meta?.target) ? error.meta.target.join(', ') : 'field'
      return { statusCode: 409, message: `A record with this ${target} already exists.` }
    }
    case 'P2003':
      return { statusCode: 409, message: 'This action violates a related record constraint.' }
    case 'P2025':
      return { statusCode: 404, message: 'Record not found.' }
    default:
      return null
  }
}

export function errorHandler(
  err: unknown,
  req: Request,
  res: Response,
  _next: NextFunction,
): void {
  if (err instanceof AppError) {
    if (!err.isOperational) {
      logger.error(err.message, { stack: err.stack, path: req.path })
    }
    res.status(err.statusCode).json(errorResponse(err.message, err.errors))
    return
  }

  if (err instanceof ZodError) {
    const issues = err.issues.map((issue) => `${issue.path.join('.')}: ${issue.message}`)
    res.status(400).json(errorResponse('Validation failed', issues))
    return
  }

  if (isPrismaKnownRequestError(err)) {
    const mapped = mapPrismaError(err)
    if (mapped) {
      res.status(mapped.statusCode).json(errorResponse(mapped.message))
      return
    }
    logger.error('Unhandled Prisma error', { code: err.code, path: req.path })
    res.status(500).json(errorResponse('A database error occurred.'))
    return
  }

  // Anything else is an unexpected, non-operational error: log full
  // detail server-side, but never leak internals to the client.
  const error = err instanceof Error ? err : new Error('Unknown error')
  logger.error(error.message, { stack: error.stack, path: req.path })

  res
    .status(500)
    .json(
      errorResponse(
        isProduction ? 'Something went wrong. Please try again later.' : error.message,
      ),
    )
}

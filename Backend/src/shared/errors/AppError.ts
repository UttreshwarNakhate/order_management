/**
 * Base class for all operational (expected, handled) errors in the
 * application. Distinguishes itself from unexpected programming
 * errors via `isOperational` — the global error handler uses this
 * flag to decide whether it's safe to show the message to the client
 * or whether it should be logged and masked instead.
 */
export class AppError extends Error {
  public readonly statusCode: number
  public readonly isOperational: boolean
  public readonly errors: string[] | undefined

  constructor(message: string, statusCode: number, errors?: string[]) {
    super(message)
    this.name = this.constructor.name
    this.statusCode = statusCode
    this.isOperational = true
    this.errors = errors

    Error.captureStackTrace(this, this.constructor)
  }
}

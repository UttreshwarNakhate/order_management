import { isProduction } from '../config/env.js'

export interface Logger {
  info(message: string, meta?: Record<string, unknown>): void
  warn(message: string, meta?: Record<string, unknown>): void
  error(message: string, meta?: Record<string, unknown>): void
  debug(message: string, meta?: Record<string, unknown>): void
}

/**
 * Console-based logger. In production it emits structured JSON lines
 * (one object per line — the standard shape most log aggregators like
 * CloudWatch/Datadog/ELK expect); in development it prints readable
 * plain text. Every call site only depends on the `Logger` interface
 * above, so swapping this implementation for Winston or Pino later is
 * a one-file change.
 */
class ConsoleLogger implements Logger {
  private write(level: string, message: string, meta?: Record<string, unknown>): void {
    if (isProduction) {
      console.log(JSON.stringify({ level, message, timestamp: new Date().toISOString(), ...meta }))
      return
    }

    const suffix = meta ? ` ${JSON.stringify(meta)}` : ''
    console.log(`[${level.toUpperCase()}] ${message}${suffix}`)
  }

  info(message: string, meta?: Record<string, unknown>): void {
    this.write('info', message, meta)
  }

  warn(message: string, meta?: Record<string, unknown>): void {
    this.write('warn', message, meta)
  }

  error(message: string, meta?: Record<string, unknown>): void {
    this.write('error', message, meta)
  }

  debug(message: string, meta?: Record<string, unknown>): void {
    if (isProduction) return
    this.write('debug', message, meta)
  }
}

export const logger: Logger = new ConsoleLogger()

import { createApp } from './app.js'
import { buildDependencies } from './container.js'
import { env } from './config/env.js'
import { logger } from './utils/logger.js'

const app = createApp(buildDependencies())

const server = app.listen(env.PORT, () => {
  logger.info(`Server listening on port ${env.PORT} (${env.NODE_ENV})`)
})

function shutdown(signal: string): void {
  logger.info(`${signal} received, shutting down gracefully...`)
  server.close(() => {
    logger.info('Server closed.')
    process.exit(0)
  })
}

process.on('SIGTERM', () => shutdown('SIGTERM'))
process.on('SIGINT', () => shutdown('SIGINT'))

process.on('unhandledRejection', (reason) => {
  logger.error('Unhandled promise rejection', { reason: String(reason) })
})

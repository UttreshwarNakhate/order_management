import { PrismaMariaDb } from '@prisma/adapter-mariadb'
import { PrismaClient } from '../../generated/prisma/client.js'
import { env, isDevelopment } from '../config/env.js'

/**
 * DATABASE_URL is parsed into discrete fields rather than passed
 * straight through, because the `mariadb` driver needs
 * `allowPublicKeyRetrieval: true` to authenticate against MySQL 8's
 * default `caching_sha2_password` plugin over a non-TLS local
 * connection — a detail that's easy to lose if the adapter only
 * accepts an opaque connection string.
 */
function buildAdapter(): PrismaMariaDb {
  const url = new URL(env.DATABASE_URL)

  return new PrismaMariaDb({
    host: url.hostname,
    port: url.port ? Number(url.port) : 3306,
    user: decodeURIComponent(url.username),
    password: decodeURIComponent(url.password),
    database: url.pathname.replace(/^\//, ''),
    connectionLimit: 10,
    allowPublicKeyRetrieval: true,
  })
}

const adapter = buildAdapter()

export const prisma = new PrismaClient({
  adapter,
  log: isDevelopment ? ['warn', 'error'] : ['error'],
})

export async function disconnectPrisma(): Promise<void> {
  await prisma.$disconnect()
}

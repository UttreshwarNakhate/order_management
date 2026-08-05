import { prisma } from './database/prisma.js'
import { PrismaUserRepository } from './modules/users/users.repository.js'
import { PrismaRefreshTokenRepository } from './modules/auth/refreshToken.repository.js'
import { AuthService } from './modules/auth/auth.service.js'
import { PrismaMenuRepository } from './modules/menu/menu.repository.js'
import { MenuService } from './modules/menu/menu.service.js'
import { PrismaOrderRepository } from './modules/orders/orders.repository.js'
import { OrderService } from './modules/orders/orders.service.js'
import { TimerOrderStatusScheduler } from './modules/orders/orderStatus.scheduler.js'
import type { AppDependencies } from './app.js'

/**
 * Builds the real, database-backed dependency graph used in
 * production/development (as opposed to `tests/buildTestApp.ts`,
 * which wires the same service classes to in-memory fakes instead).
 * This is the only file that connects the Prisma-backed repositories
 * to the rest of the app.
 */
export function buildDependencies(): AppDependencies {
  const userRepository = new PrismaUserRepository(prisma)
  const refreshTokenRepository = new PrismaRefreshTokenRepository(prisma)
  const authService = new AuthService(userRepository, refreshTokenRepository)

  const menuRepository = new PrismaMenuRepository(prisma)
  const menuService = new MenuService(menuRepository)

  const orderRepository = new PrismaOrderRepository(prisma)
  const orderStatusScheduler = new TimerOrderStatusScheduler(orderRepository)
  const orderService = new OrderService(orderRepository, menuRepository, orderStatusScheduler)

  return { authService, menuService, orderService }
}

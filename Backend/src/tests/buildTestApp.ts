import { createApp } from '../app.js'
import { AuthService } from '../modules/auth/auth.service.js'
import { MenuService } from '../modules/menu/menu.service.js'
import { OrderService } from '../modules/orders/orders.service.js'
import { FakeUserRepository } from './fakes/user.repository.fake.js'
import { FakeRefreshTokenRepository } from './fakes/refreshToken.repository.fake.js'
import { FakeMenuRepository } from './fakes/menu.repository.fake.js'
import { FakeOrderRepository } from './fakes/order.repository.fake.js'

export function buildTestApp() {
  const userRepository = new FakeUserRepository()
  const refreshTokenRepository = new FakeRefreshTokenRepository()
  const menuRepository = new FakeMenuRepository()
  const orderRepository = new FakeOrderRepository()

  const authService = new AuthService(userRepository, refreshTokenRepository)
  const menuService = new MenuService(menuRepository)
  // No status scheduler injected here on purpose — tests shouldn't
  // have to deal with real (or even fake) timers just to hit the
  // order routes; scheduler behavior has its own dedicated test suite.
  const orderService = new OrderService(orderRepository, menuRepository)

  const app = createApp({ authService, menuService, orderService })

  return {
    app,
    userRepository,
    refreshTokenRepository,
    menuRepository,
    orderRepository,
    authService,
    menuService,
    orderService,
  }
}

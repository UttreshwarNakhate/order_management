import { Router } from 'express'
import type { AuthService } from './auth.service.js'
import { createAuthController } from './auth.controller.js'
import { loginSchema, registerSchema } from './auth.schema.js'
import { validateRequest } from '../../middlewares/validateRequest.js'
import { authenticate } from '../../middlewares/authenticate.js'
import { authRateLimiter } from '../../middlewares/rateLimiter.js'

export function createAuthRouter(authService: AuthService): Router {
  const router = Router()
  const controller = createAuthController(authService)

  router.post(
    '/register',
    authRateLimiter,
    validateRequest({ body: registerSchema }),
    controller.register,
  )
  router.post('/login', authRateLimiter, validateRequest({ body: loginSchema }), controller.login)
  router.post('/refresh-token', authRateLimiter, controller.refreshToken)
  router.post('/logout', controller.logout)
  router.post('/logout-all', authenticate, controller.logoutAllDevices)
  router.get('/profile', authenticate, controller.profile)

  return router
}

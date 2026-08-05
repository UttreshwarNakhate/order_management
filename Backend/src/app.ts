import 'express-async-errors'
import express, { Router, type Express } from 'express'
import cors from 'cors'
import compression from 'compression'
import cookieParser from 'cookie-parser'
import swaggerUi from 'swagger-ui-express'

import { corsOptions } from './config/cors.js'
import { helmetMiddleware } from './config/helmet.js'
import { env } from './config/env.js'
import { requestLogger } from './middlewares/requestLogger.js'
import { apiRateLimiter } from './middlewares/rateLimiter.js'
import { notFound } from './middlewares/notFound.js'
import { errorHandler } from './middlewares/errorHandler.js'
import { successResponse } from './utils/formatResponse.js'
import { openApiDocument } from './docs/openapi.js'
import type { AuthService } from './modules/auth/auth.service.js'
import { createAuthRouter } from './modules/auth/auth.routes.js'
import type { MenuService } from './modules/menu/menu.service.js'
import { createMenuRouter } from './modules/menu/menu.routes.js'
import type { OrderService } from './modules/orders/orders.service.js'
import { createOrderRouter } from './modules/orders/orders.routes.js'

export interface AppDependencies {
  authService: AuthService
  menuService: MenuService
  orderService: OrderService
}

export function createApp(deps: AppDependencies): Express {
  const app = express()

  // --- Security & cross-cutting middleware -------------------------
  app.use(helmetMiddleware)
  app.use(cors(corsOptions))
  app.use(compression())
  app.use(cookieParser(env.COOKIE_SECRET))
  app.use(express.json({ limit: '10kb' }))
  app.use(express.urlencoded({ extended: true, limit: '10kb' }))
  app.use(requestLogger)
  app.use('/api', apiRateLimiter)

  // --- Health check --------------------------------------------------
  app.get('/health', (_req, res) => {
    res.json(successResponse('Service is healthy', { status: 'ok', timestamp: new Date().toISOString() }))
  })

  // --- API documentation ----------------------------------------------
  app.get('/api/docs.json', (_req, res) => {
    res.json(openApiDocument)
  })
  app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(openApiDocument))

  // --- API routes ------------------------------------------------------
  const apiRouter = Router()
  apiRouter.use('/auth', createAuthRouter(deps.authService))
  apiRouter.use('/menu', createMenuRouter(deps.menuService))
  apiRouter.use('/orders', createOrderRouter(deps.orderService))
  app.use('/api/v1', apiRouter)

  // --- 404 + centralized error handling ------------------------------
  app.use(notFound)
  app.use(errorHandler)

  return app
}

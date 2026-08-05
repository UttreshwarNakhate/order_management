import { Router } from 'express'
import type { OrderService } from './orders.service.js'
import { createOrderController } from './orders.controller.js'
import {
  createOrderSchema,
  orderIdParamSchema,
  orderQuerySchema,
  updateOrderStatusSchema,
} from './orders.schema.js'
import { validateRequest } from '../../middlewares/validateRequest.js'
import { authenticate } from '../../middlewares/authenticate.js'
import { authorize } from '../../middlewares/authorize.js'
import { optionalAuthenticate } from '../../middlewares/optionalAuthenticate.js'

export function createOrderRouter(orderService: OrderService): Router {
  const router = Router()
  const controller = createOrderController(orderService)

  // Supports both guest and authenticated checkout — see optionalAuthenticate.
  router.post('/', optionalAuthenticate, validateRequest({ body: createOrderSchema }), controller.create)

  // Enumerating orders requires auth and is scoped by role inside the service.
  router.get('/', authenticate, validateRequest({ query: orderQuerySchema }), controller.list)

  // Public: the order id itself is the tracking capability — see OrderService.getById.
  router.get('/:id', validateRequest({ params: orderIdParamSchema }), controller.getById)

  router.patch(
    '/:id/status',
    authenticate,
    authorize('ADMIN'),
    validateRequest({ params: orderIdParamSchema, body: updateOrderStatusSchema }),
    controller.updateStatus,
  )

  router.delete(
    '/:id',
    authenticate,
    authorize('ADMIN'),
    validateRequest({ params: orderIdParamSchema }),
    controller.remove,
  )

  return router
}

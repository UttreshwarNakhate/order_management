import { Router } from 'express'
import type { MenuService } from './menu.service.js'
import { createMenuController } from './menu.controller.js'
import {
  createMenuItemSchema,
  menuIdParamSchema,
  menuQuerySchema,
  updateMenuItemSchema,
} from './menu.schema.js'
import { validateRequest } from '../../middlewares/validateRequest.js'
import { authenticate } from '../../middlewares/authenticate.js'
import { authorize } from '../../middlewares/authorize.js'

export function createMenuRouter(menuService: MenuService): Router {
  const router = Router()
  const controller = createMenuController(menuService)

  // Public
  router.get('/', validateRequest({ query: menuQuerySchema }), controller.list)
  router.get('/:id', validateRequest({ params: menuIdParamSchema }), controller.getById)

  // Admin-only management (optional per the assignment, included for completeness)
  router.post(
    '/',
    authenticate,
    authorize('ADMIN'),
    validateRequest({ body: createMenuItemSchema }),
    controller.create,
  )
  router.put(
    '/:id',
    authenticate,
    authorize('ADMIN'),
    validateRequest({ params: menuIdParamSchema, body: updateMenuItemSchema }),
    controller.update,
  )
  router.delete(
    '/:id',
    authenticate,
    authorize('ADMIN'),
    validateRequest({ params: menuIdParamSchema }),
    controller.remove,
  )

  return router
}

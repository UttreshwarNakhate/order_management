import type { Request, Response } from 'express'
import type { MenuService } from './menu.service.js'
import { asyncHandler } from '../../utils/asyncHandler.js'
import { successResponse } from '../../utils/formatResponse.js'
import type { MenuQuery, CreateMenuItemBody, UpdateMenuItemBody } from './menu.schema.js'

export function createMenuController(menuService: MenuService) {
  const list = asyncHandler(async (req: Request, res: Response) => {
    const query = req.query as unknown as MenuQuery
    const result = await menuService.list(query)
    res.json({
      ...successResponse('Menu retrieved successfully', result.items),
      meta: result.meta,
    })
  })

  const getById = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params as { id: string }
    const item = await menuService.getById(id)
    res.json(successResponse('Menu item retrieved successfully', item))
  })

  const create = asyncHandler(async (req: Request, res: Response) => {
    const body = req.body as CreateMenuItemBody
    const item = await menuService.create(body)
    res.status(201).json(successResponse('Menu item created successfully', item))
  })

  const update = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params as { id: string }
    const body = req.body as UpdateMenuItemBody
    const item = await menuService.update(id, body)
    res.json(successResponse('Menu item updated successfully', item))
  })

  const remove = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params as { id: string }
    await menuService.remove(id)
    res.json(successResponse('Menu item deleted successfully', null))
  })

  return { list, getById, create, update, remove }
}

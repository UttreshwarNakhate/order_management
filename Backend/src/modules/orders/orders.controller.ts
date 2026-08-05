import type { Request, Response } from 'express'
import type { OrderService, RequestingUser } from './orders.service.js'
import { asyncHandler } from '../../utils/asyncHandler.js'
import { successResponse } from '../../utils/formatResponse.js'
import type { CreateOrderBody, OrderQuery, UpdateOrderStatusBody } from './orders.schema.js'

function toRequestingUser(req: Request): RequestingUser {
  return req.user ? { id: req.user.sub, role: req.user.role } : null
}

export function createOrderController(orderService: OrderService) {
  const create = asyncHandler(async (req: Request, res: Response) => {
    const body = req.body as CreateOrderBody
    const order = await orderService.createOrder({
      ...body,
      userId: req.user?.sub ?? null,
    })
    res.status(201).json(successResponse('Order placed successfully', order))
  })

  const list = asyncHandler(async (req: Request, res: Response) => {
    const query = req.query as unknown as OrderQuery
    const result = await orderService.list(toRequestingUser(req), query)
    res.json({
      ...successResponse('Orders retrieved successfully', result.items),
      meta: result.meta,
    })
  })

  const getById = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params as { id: string }
    const order = await orderService.getById(id)
    res.json(successResponse('Order retrieved successfully', order))
  })

  const updateStatus = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params as { id: string }
    const { status } = req.body as UpdateOrderStatusBody
    const order = await orderService.updateStatus(id, status)
    res.json(successResponse('Order status updated successfully', order))
  })

  const remove = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params as { id: string }
    await orderService.remove(id)
    res.json(successResponse('Order deleted successfully', null))
  })

  return { create, list, getById, updateStatus, remove }
}

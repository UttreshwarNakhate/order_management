import { z } from 'zod'
import { ORDER_STATUS_SEQUENCE } from '../../types/order.types.js'

const PHONE_PATTERN = /^\+?[\d\s()-]{7,20}$/

export const orderIdParamSchema = z.object({
  id: z.string().uuid('Invalid order id'),
})

export const createOrderSchema = z.object({
  customerName: z.string().trim().min(2, 'Name must be at least 2 characters').max(200),
  address: z.string().trim().min(5, 'Address must be at least 5 characters').max(500),
  phone: z
    .string()
    .trim()
    .min(1, 'Phone number is required')
    .regex(PHONE_PATTERN, 'Enter a valid phone number'),
  items: z
    .array(
      z.object({
        menuId: z.string().uuid('Invalid menu item id'),
        quantity: z.number().int().positive('Quantity must be greater than 0'),
      }),
    )
    .min(1, 'Order must contain at least one item'),
})

export const updateOrderStatusSchema = z.object({
  status: z.enum(ORDER_STATUS_SEQUENCE),
})

export const orderQuerySchema = z.object({
  page: z.string().optional(),
  limit: z.string().optional(),
  status: z.enum(ORDER_STATUS_SEQUENCE).optional(),
})

export type CreateOrderBody = z.infer<typeof createOrderSchema>
export type UpdateOrderStatusBody = z.infer<typeof updateOrderStatusSchema>
export type OrderQuery = z.infer<typeof orderQuerySchema>

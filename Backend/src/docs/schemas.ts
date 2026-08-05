import { z } from 'zod'

export const userResponseSchema = z.object({
  id: z.uuid(),
  name: z.string(),
  email: z.email(),
  role: z.enum(['USER', 'ADMIN']),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
})

export const authResponseSchema = z.object({
  user: userResponseSchema,
  accessToken: z.string().meta({ description: 'Short-lived JWT access token' }),
})

export const menuItemResponseSchema = z.object({
  id: z.uuid(),
  name: z.string(),
  description: z.string(),
  image: z.url(),
  price: z.number(),
  category: z.string(),
  available: z.boolean(),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
})

export const orderItemResponseSchema = z.object({
  id: z.uuid(),
  orderId: z.uuid(),
  menuId: z.uuid(),
  menuName: z.string().optional(),
  quantity: z.number().int(),
  price: z.number(),
  subtotal: z.number(),
})

export const orderResponseSchema = z.object({
  id: z.uuid(),
  customerName: z.string(),
  address: z.string(),
  phone: z.string(),
  status: z.enum(['ORDER_RECEIVED', 'PREPARING', 'OUT_FOR_DELIVERY', 'DELIVERED']),
  total: z.number(),
  userId: z.uuid().nullable(),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
  items: z.array(orderItemResponseSchema),
})

export const paginationMetaSchema = z.object({
  page: z.number().int(),
  limit: z.number().int(),
  total: z.number().int(),
  totalPages: z.number().int(),
})

export function successEnvelope<T extends z.ZodType>(dataSchema: T) {
  return z.object({
    success: z.literal(true),
    message: z.string(),
    data: dataSchema,
  })
}

export function paginatedEnvelope<T extends z.ZodType>(dataSchema: T) {
  return z.object({
    success: z.literal(true),
    message: z.string(),
    data: z.array(dataSchema),
    meta: paginationMetaSchema,
  })
}

export const errorResponseSchema = z.object({
  success: z.literal(false),
  message: z.string(),
  errors: z.array(z.string()).optional(),
})

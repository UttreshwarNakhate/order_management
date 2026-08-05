import { z } from 'zod'

export const menuIdParamSchema = z.object({
  id: z.string().uuid('Invalid menu item id'),
})

export const menuQuerySchema = z.object({
  page: z.string().optional(),
  limit: z.string().optional(),
  category: z.string().trim().min(1).optional(),
  available: z
    .enum(['true', 'false'])
    .optional()
    .transform((value) => (value === undefined ? undefined : value === 'true')),
})

export const createMenuItemSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(200),
  description: z.string().trim().min(1, 'Description is required').max(2000),
  image: z.string().url('Image must be a valid URL'),
  price: z.number().positive('Price must be greater than 0').max(10_000),
  category: z.string().trim().min(1, 'Category is required').max(100),
  available: z.boolean().optional().default(true),
})

export const updateMenuItemSchema = createMenuItemSchema.partial()

export type MenuQuery = z.infer<typeof menuQuerySchema>
export type CreateMenuItemBody = z.infer<typeof createMenuItemSchema>
export type UpdateMenuItemBody = z.infer<typeof updateMenuItemSchema>

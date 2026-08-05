import type { MenuItem } from './menu.types'

export interface CartItem {
  menuItemId: string
  name: string
  price: number
  imageUrl: string
  quantity: number
}

export interface CartTotals {
  itemCount: number
  subtotal: number
}

export type AddToCartInput = Pick<
  MenuItem,
  'id' | 'name' | 'price' | 'imageUrl'
>

export const ORDER_STATUSES = [
  'ORDER_RECEIVED',
  'PREPARING',
  'OUT_FOR_DELIVERY',
  'DELIVERED',
] as const

export type OrderStatus = (typeof ORDER_STATUSES)[number]

export interface OrderItem {
  menuItemId: string
  name: string
  price: number
  quantity: number
}

export interface DeliveryDetails {
  name: string
  address: string
  phone: string
}

export interface Order {
  id: string
  items: OrderItem[]
  subtotal: number
  status: OrderStatus
  delivery: DeliveryDetails
  createdAt: string
  updatedAt: string
}

export interface CreateOrderPayload {
  items: OrderItem[]
  delivery: DeliveryDetails
}

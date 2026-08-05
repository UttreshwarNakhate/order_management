export const ORDER_STATUS_SEQUENCE = [
  'ORDER_RECEIVED',
  'PREPARING',
  'OUT_FOR_DELIVERY',
  'DELIVERED',
] as const

export type OrderStatus = (typeof ORDER_STATUS_SEQUENCE)[number]

export interface OrderItem {
  id: string
  orderId: string
  menuId: string
  quantity: number
  /** Snapshotted at order time — menu prices can change after the fact. */
  price: number
  subtotal: number
  /** Enriched from the menu at read time for display; not a stored column. */
  menuName?: string
}

export interface Order {
  id: string
  customerName: string
  address: string
  phone: string
  status: OrderStatus
  total: number
  userId: string | null
  createdAt: Date
  updatedAt: Date
  items: OrderItem[]
}

export function getStatusIndex(status: OrderStatus): number {
  return ORDER_STATUS_SEQUENCE.indexOf(status)
}

export function nextStatus(status: OrderStatus): OrderStatus | null {
  return ORDER_STATUS_SEQUENCE[getStatusIndex(status) + 1] ?? null
}

import type { OrderStatus } from '@/types/order.types'
import { ORDER_STATUSES } from '@/types/order.types'

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  ORDER_RECEIVED: 'Order Received',
  PREPARING: 'Preparing',
  OUT_FOR_DELIVERY: 'Out for Delivery',
  DELIVERED: 'Delivered',
}

/** Signal color token per status, matched to kitchen equipment colors. */
export const ORDER_STATUS_COLOR: Record<OrderStatus, string> = {
  ORDER_RECEIVED: 'var(--color-received)',
  PREPARING: 'var(--color-amber)',
  OUT_FOR_DELIVERY: 'var(--color-flame)',
  DELIVERED: 'var(--color-herb)',
}

export function getStatusIndex(status: OrderStatus): number {
  return ORDER_STATUSES.indexOf(status)
}

export function isStatusComplete(
  status: OrderStatus,
  currentStatus: OrderStatus,
): boolean {
  return getStatusIndex(status) <= getStatusIndex(currentStatus)
}

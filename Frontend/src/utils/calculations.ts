import type { CartItem } from '@/types/cart.types'

export function calculateSubtotal(item: Pick<CartItem, 'price' | 'quantity'>): number {
  return roundToCents(item.price * item.quantity)
}

export function calculateGrandTotal(items: CartItem[]): number {
  const total = items.reduce((sum, item) => sum + calculateSubtotal(item), 0)
  return roundToCents(total)
}

export function calculateItemCount(items: CartItem[]): number {
  return items.reduce((count, item) => count + item.quantity, 0)
}

/** Avoids floating point drift (e.g. 0.1 + 0.2) when summing money values. */
function roundToCents(value: number): number {
  return Math.round(value * 100) / 100
}

import { describe, expect, it } from 'vitest'
import {
  calculateGrandTotal,
  calculateItemCount,
  calculateSubtotal,
} from '@/utils/calculations'
import type { CartItem } from '@/types/cart.types'

function makeItem(overrides: Partial<CartItem> = {}): CartItem {
  return {
    menuItemId: 'itm_1',
    name: 'Test Item',
    price: 9.99,
    imageUrl: 'https://example.com/img.jpg',
    quantity: 1,
    ...overrides,
  }
}

describe('calculateSubtotal', () => {
  it('multiplies price by quantity', () => {
    expect(calculateSubtotal({ price: 10, quantity: 3 })).toBe(30)
  })

  it('avoids floating point drift', () => {
    expect(calculateSubtotal({ price: 0.1, quantity: 3 })).toBe(0.3)
  })
})

describe('calculateGrandTotal', () => {
  it('sums subtotals across items', () => {
    const items = [makeItem({ price: 10, quantity: 2 }), makeItem({ price: 5, quantity: 1 })]
    expect(calculateGrandTotal(items)).toBe(25)
  })

  it('returns 0 for an empty cart', () => {
    expect(calculateGrandTotal([])).toBe(0)
  })
})

describe('calculateItemCount', () => {
  it('sums quantities, not line count', () => {
    const items = [makeItem({ quantity: 2 }), makeItem({ quantity: 3 })]
    expect(calculateItemCount(items)).toBe(5)
  })

  it('returns 0 for an empty cart', () => {
    expect(calculateItemCount([])).toBe(0)
  })
})

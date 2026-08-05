import { describe, expect, it } from 'vitest'
import { formatCurrency } from '@/utils/currency'

describe('formatCurrency', () => {
  it('formats a whole number as USD', () => {
    expect(formatCurrency(10)).toBe('$10.00')
  })

  it('formats cents correctly', () => {
    expect(formatCurrency(9.5)).toBe('$9.50')
  })

  it('formats zero', () => {
    expect(formatCurrency(0)).toBe('$0.00')
  })
})

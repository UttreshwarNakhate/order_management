import { describe, expect, it } from 'vitest'
import { checkoutSchema } from '@/schemas/checkout.schema'

const VALID_INPUT = {
  name: 'Jordan Lee',
  address: '123 Market Street',
  phone: '555-123-4567',
}

describe('checkoutSchema', () => {
  it('accepts valid input', () => {
    const result = checkoutSchema.safeParse(VALID_INPUT)
    expect(result.success).toBe(true)
  })

  it('trims whitespace from all fields', () => {
    const result = checkoutSchema.safeParse({
      name: '  Jordan Lee  ',
      address: '  123 Market Street  ',
      phone: '  555-123-4567  ',
    })
    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.data.name).toBe('Jordan Lee')
      expect(result.data.address).toBe('123 Market Street')
      expect(result.data.phone).toBe('555-123-4567')
    }
  })

  it('rejects a missing name', () => {
    const result = checkoutSchema.safeParse({ ...VALID_INPUT, name: '' })
    expect(result.success).toBe(false)
  })

  it('rejects a name that is only whitespace', () => {
    const result = checkoutSchema.safeParse({ ...VALID_INPUT, name: '   ' })
    expect(result.success).toBe(false)
  })

  it('rejects a missing address', () => {
    const result = checkoutSchema.safeParse({ ...VALID_INPUT, address: '' })
    expect(result.success).toBe(false)
  })

  it('rejects an address shorter than 5 characters', () => {
    const result = checkoutSchema.safeParse({ ...VALID_INPUT, address: '123' })
    expect(result.success).toBe(false)
  })

  it('rejects an invalid phone number', () => {
    const result = checkoutSchema.safeParse({ ...VALID_INPUT, phone: 'not-a-phone' })
    expect(result.success).toBe(false)
  })

  it('rejects a missing phone number', () => {
    const result = checkoutSchema.safeParse({ ...VALID_INPUT, phone: '' })
    expect(result.success).toBe(false)
  })
})

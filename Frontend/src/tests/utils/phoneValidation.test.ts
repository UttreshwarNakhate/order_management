import { describe, expect, it } from 'vitest'
import { isValidPhoneNumber } from '@/utils/phoneValidation'

describe('isValidPhoneNumber', () => {
  it('accepts common valid formats', () => {
    expect(isValidPhoneNumber('555-123-4567')).toBe(true)
    expect(isValidPhoneNumber('(555) 123-4567')).toBe(true)
    expect(isValidPhoneNumber('+1 555 123 4567')).toBe(true)
    expect(isValidPhoneNumber('5551234567')).toBe(true)
  })

  it('trims surrounding whitespace before validating', () => {
    expect(isValidPhoneNumber('  555-123-4567  ')).toBe(true)
  })

  it('rejects strings with too few digits', () => {
    expect(isValidPhoneNumber('12345')).toBe(false)
  })

  it('rejects non-phone characters', () => {
    expect(isValidPhoneNumber('call me maybe')).toBe(false)
  })

  it('rejects an empty string', () => {
    expect(isValidPhoneNumber('')).toBe(false)
  })
})

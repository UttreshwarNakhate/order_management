import { describe, expect, it } from 'vitest'
import { loginSchema } from '@/features/auth/schemas/login.schema'

describe('loginSchema', () => {
  it('accepts a valid email and password', () => {
    expect(loginSchema.safeParse({ email: 'demo@example.com', password: 'password123' }).success).toBe(
      true,
    )
  })

  it('rejects an invalid email format', () => {
    expect(loginSchema.safeParse({ email: 'not-an-email', password: 'password123' }).success).toBe(
      false,
    )
  })

  it('rejects a missing email', () => {
    expect(loginSchema.safeParse({ email: '', password: 'password123' }).success).toBe(false)
  })

  it('rejects a password shorter than 8 characters', () => {
    expect(loginSchema.safeParse({ email: 'demo@example.com', password: 'short' }).success).toBe(
      false,
    )
  })

  it('rejects a missing password', () => {
    expect(loginSchema.safeParse({ email: 'demo@example.com', password: '' }).success).toBe(false)
  })
})

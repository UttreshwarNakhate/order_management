import { z } from 'zod'
import { VALIDATION_MESSAGES } from '@/constants/messages'

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, VALIDATION_MESSAGES.REQUIRED('Email'))
    .email(VALIDATION_MESSAGES.INVALID_EMAIL),
  password: z
    .string()
    .min(1, VALIDATION_MESSAGES.REQUIRED('Password'))
    .min(8, VALIDATION_MESSAGES.MIN_LENGTH('Password', 8)),
})

export type LoginFormValues = z.infer<typeof loginSchema>

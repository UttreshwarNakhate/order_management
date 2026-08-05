import { z } from 'zod'
import { isValidPhoneNumber } from '@/utils/phoneValidation'
import { VALIDATION_MESSAGES } from '@/constants/messages'

export const checkoutSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, VALIDATION_MESSAGES.REQUIRED('Name'))
    .min(2, VALIDATION_MESSAGES.MIN_LENGTH('Name', 2)),
  address: z
    .string()
    .trim()
    .min(1, VALIDATION_MESSAGES.REQUIRED('Address'))
    .min(5, VALIDATION_MESSAGES.MIN_LENGTH('Address', 5)),
  phone: z
    .string()
    .trim()
    .min(1, VALIDATION_MESSAGES.REQUIRED('Phone number'))
    .refine(isValidPhoneNumber, VALIDATION_MESSAGES.INVALID_PHONE),
})

export type CheckoutFormValues = z.infer<typeof checkoutSchema>

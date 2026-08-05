/**
 * Accepts common phone formats: optional leading +, digits, spaces,
 * hyphens, and parentheses. Requires at least 7 significant digits so
 * short garbage input doesn't slip through.
 */
const PHONE_PATTERN = /^\+?[\d\s()-]{7,20}$/

export function isValidPhoneNumber(value: string): boolean {
  const trimmed = value.trim()
  const digitCount = trimmed.replace(/\D/g, '').length
  return PHONE_PATTERN.test(trimmed) && digitCount >= 7
}

export const VALIDATION_MESSAGES = {
  REQUIRED: (field: string) => `${field} is required`,
  MIN_LENGTH: (field: string, min: number) =>
    `${field} must be at least ${min} characters`,
  INVALID_PHONE: 'Enter a valid phone number',
  INVALID_EMAIL: 'Enter a valid email address',
}

export const UI_MESSAGES = {
  MENU_EMPTY: 'The menu is empty right now',
  MENU_EMPTY_HINT: 'Check back shortly — the kitchen is restocking.',
  MENU_ERROR: "We couldn't load the menu",
  MENU_ERROR_HINT: 'Check your connection and try again.',
  CART_EMPTY: 'Your cart is empty',
  CART_EMPTY_HINT: 'Add something from the menu to get started.',
  ORDER_ERROR: "We couldn't place your order",
  ORDER_ERROR_HINT: 'Nothing was charged. Please try again.',
  ORDER_SUCCESS_TITLE: 'Order placed successfully',
  ORDER_TRACKING_ERROR: "We couldn't find that order",
}

export const APP_ROUTES = {
  MENU: '/',
  CART: '/cart',
  CHECKOUT: '/checkout',
  ORDER_TRACKING: '/order/:id',
  orderTracking: (id: string) => `/order/${id}`,
  LOGIN: '/login',
  FORGOT_PASSWORD: '/forgot-password',
} as const

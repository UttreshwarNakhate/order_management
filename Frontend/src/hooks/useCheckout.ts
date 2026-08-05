import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { orderService } from '@/services/order.service'
import { useCart } from '@/hooks/useCart'
import { APP_ROUTES } from '@/constants/routes'
import { checkoutSchema, type CheckoutFormValues } from '@/schemas/checkout.schema'
import type { ApiError } from '@/types/api.types'
import type { OrderItem } from '@/types/order.types'

export function useCheckout() {
  const { items } = useCart()
  const navigate = useNavigate()

  const form = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: { name: '', address: '', phone: '' },
  })

  const placeOrderMutation = useMutation({
    mutationFn: (values: CheckoutFormValues) => {
      const orderItems: OrderItem[] = items.map((item) => ({
        menuItemId: item.menuItemId,
        name: item.name,
        price: item.price,
        quantity: item.quantity,
      }))

      return orderService.createOrder({
        items: orderItems,
        delivery: values,
      })
    },
    onSuccess: (order) => {
      // The cart is intentionally left untouched here — it's cleared by
      // the order tracking page once mounted, not here. Clearing it in
      // this callback raced with this page's own empty-cart redirect
      // guard: the cart-cleared update and this mutation's `isSuccess`
      // flip land in different render passes, so there was a render
      // with an empty cart and isSuccess still false — exactly what
      // the guard below watches for — which fired an unwanted redirect
      // back to /cart before the navigation below could commit.
      navigate(APP_ROUTES.orderTracking(order.id), { state: { justPlaced: true } })
    },
  })

  function onSubmit(values: CheckoutFormValues) {
    placeOrderMutation.mutate(values)
  }

  const apiError = placeOrderMutation.error as ApiError | null

  return {
    form,
    onSubmit: form.handleSubmit(onSubmit),
    isSubmitting: placeOrderMutation.isPending,
    apiError,
  }
}

import { Navigate } from 'react-router-dom'
import { PageHeader } from '@/components/common/PageHeader'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { Price } from '@/components/common/Price'
import { useCheckout } from '@/hooks/useCheckout'
import { useCart } from '@/hooks/useCart'
import { APP_ROUTES } from '@/constants/routes'
import { UI_MESSAGES } from '@/constants/messages'

export default function CheckoutPage() {
  const { items, subtotal, isEmpty } = useCart()
  const { form, onSubmit, isSubmitting, apiError } = useCheckout()
  const {
    register,
    formState: { errors },
  } = form

  // Guard against navigating here directly with nothing in the cart.
  // Safe to key purely on `isEmpty`: the cart is only ever cleared by
  // the order tracking page after a successful order, well after this
  // page has already unmounted.
  if (isEmpty) {
    return <Navigate to={APP_ROUTES.CART} replace />
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Checkout" description="Tell us where to send it." />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.5fr_1fr]">
        <Card>
          <CardContent className="pt-6">
            <form onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="name">Full name</Label>
                <Input
                  id="name"
                  autoComplete="name"
                  placeholder="Jordan Lee"
                  invalid={!!errors.name}
                  aria-describedby={errors.name ? 'name-error' : undefined}
                  {...register('name')}
                />
                {errors.name && (
                  <p id="name-error" className="text-xs text-(--color-danger)">
                    {errors.name.message}
                  </p>
                )}
              </div>

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="address">Delivery address</Label>
                <Input
                  id="address"
                  autoComplete="street-address"
                  placeholder="123 Market Street, Apt 4B"
                  invalid={!!errors.address}
                  aria-describedby={errors.address ? 'address-error' : undefined}
                  {...register('address')}
                />
                {errors.address && (
                  <p id="address-error" className="text-xs text-(--color-danger)">
                    {errors.address.message}
                  </p>
                )}
              </div>

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="phone">Phone number</Label>
                <Input
                  id="phone"
                  type="tel"
                  autoComplete="tel"
                  placeholder="(555) 123-4567"
                  invalid={!!errors.phone}
                  aria-describedby={errors.phone ? 'phone-error' : undefined}
                  {...register('phone')}
                />
                {errors.phone && (
                  <p id="phone-error" className="text-xs text-(--color-danger)">
                    {errors.phone.message}
                  </p>
                )}
              </div>

              {apiError && (
                <div
                  role="alert"
                  className="rounded-md border border-(--color-danger-bg) bg-(--color-danger-bg)/60 px-3 py-2 text-sm text-(--color-danger)"
                >
                  <p className="font-semibold">{UI_MESSAGES.ORDER_ERROR}</p>
                  <p className="text-xs">{apiError.message}</p>
                </div>
              )}

              <Button type="submit" size="lg" isLoading={isSubmitting} className="mt-2">
                {isSubmitting ? 'Placing order…' : 'Place order'}
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card className="h-fit">
          <CardContent className="flex flex-col gap-3 pt-6">
            <h2 className="font-display text-lg font-bold text-(--color-ink)">Order summary</h2>
            <div className="flex flex-col gap-2">
              {items.map((item) => (
                <div key={item.menuItemId} className="flex items-center justify-between text-sm">
                  <span className="text-(--color-ink-muted)">
                    {item.quantity} × {item.name}
                  </span>
                  <Price amount={item.price * item.quantity} mono className="text-(--color-ink)" />
                </div>
              ))}
            </div>
            <Separator />
            <div className="flex items-center justify-between">
              <span className="font-display text-base font-bold text-(--color-ink)">Total</span>
              <Price amount={subtotal} mono className="font-display text-base font-bold text-(--color-ink)" />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

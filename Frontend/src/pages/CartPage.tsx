import { Link, useNavigate } from 'react-router-dom'
import { ShoppingCart } from 'lucide-react'
import { PageHeader } from '@/components/common/PageHeader'
import { EmptyState } from '@/components/common/EmptyState'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { Price } from '@/components/common/Price'
import { CartItem } from '@/components/cart/CartItem'
import { useCart } from '@/hooks/useCart'
import { APP_ROUTES } from '@/constants/routes'
import { UI_MESSAGES } from '@/constants/messages'

export default function CartPage() {
  const { items, subtotal, isEmpty } = useCart()
  const navigate = useNavigate()

  if (isEmpty) {
    return (
      <div className="flex flex-col gap-6">
        <PageHeader title="Your Cart" description="Review your order before checkout." />
        <EmptyState
          icon={<ShoppingCart className="h-8 w-8" />}
          title={UI_MESSAGES.CART_EMPTY}
          hint={UI_MESSAGES.CART_EMPTY_HINT}
          action={
            <Button asChild>
              <Link to={APP_ROUTES.MENU}>Browse the menu</Link>
            </Button>
          }
        />
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Your Cart" description="Review your order before checkout." />

      <Card>
        <CardContent className="pt-4">
          {items.map((item) => (
            <CartItem key={item.menuItemId} item={item} />
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardContent className="flex flex-col gap-3 pt-4">
          <div className="flex items-center justify-between">
            <span className="text-sm text-(--color-ink-muted)">Subtotal</span>
            <Price amount={subtotal} mono className="font-semibold text-(--color-ink)" />
          </div>
          <p className="text-xs text-(--color-ink-muted)">
            Delivery fee and tax are calculated at checkout.
          </p>
          <Separator />
          <div className="flex items-center justify-between">
            <span className="font-display text-lg font-bold text-(--color-ink)">Total</span>
            <Price amount={subtotal} mono className="font-display text-lg font-bold text-(--color-ink)" />
          </div>
        </CardContent>
      </Card>

      <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
        <Button variant="secondary" asChild>
          <Link to={APP_ROUTES.MENU}>Add more items</Link>
        </Button>
        <Button
          disabled={isEmpty}
          onClick={() => navigate(APP_ROUTES.CHECKOUT)}
          size="lg"
        >
          Proceed to checkout
        </Button>
      </div>
    </div>
  )
}

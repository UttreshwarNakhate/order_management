import { Trash2 } from 'lucide-react'
import { QuantitySelector } from './QuantitySelector'
import { Price } from '@/components/common/Price'
import { useCart } from '@/hooks/useCart'
import { calculateSubtotal } from '@/utils/calculations'
import type { CartItem as CartItemType } from '@/types/cart.types'

interface CartItemProps {
  item: CartItemType
}

export function CartItem({ item }: CartItemProps) {
  const { incrementQuantity, decrementQuantity, removeItem } = useCart()

  return (
    <div className="flex items-center gap-4 border-b border-(--color-line) py-4 last:border-b-0">
      <img
        src={item.imageUrl}
        alt={item.name}
        className="h-16 w-16 shrink-0 rounded-md object-cover"
        loading="lazy"
      />

      <div className="min-w-0 flex-1">
        <p className="truncate font-semibold text-(--color-ink)">{item.name}</p>
        <Price amount={item.price} className="text-sm text-(--color-ink-muted)" />
      </div>

      <QuantitySelector
        quantity={item.quantity}
        itemName={item.name}
        onIncrement={() => incrementQuantity(item.menuItemId)}
        onDecrement={() => decrementQuantity(item.menuItemId)}
      />

      <Price
        amount={calculateSubtotal(item)}
        mono
        className="w-16 shrink-0 text-right text-sm font-semibold text-(--color-ink)"
      />

      <button
        type="button"
        onClick={() => removeItem(item.menuItemId)}
        aria-label={`Remove ${item.name} from cart`}
        className="shrink-0 rounded-md p-2 text-(--color-ink-muted) transition-colors hover:bg-(--color-danger-bg) hover:text-(--color-danger) focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--color-danger)"
      >
        <Trash2 className="h-4 w-4" />
      </button>
    </div>
  )
}

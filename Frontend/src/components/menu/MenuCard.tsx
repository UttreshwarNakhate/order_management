import { Plus, Check } from 'lucide-react'
import { useState } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Price } from '@/components/common/Price'
import { useCart } from '@/hooks/useCart'
import type { MenuItem } from '@/types/menu.types'

interface MenuCardProps {
  item: MenuItem
}

export function MenuCard({ item }: MenuCardProps) {
  const { addItem } = useCart()
  const [justAdded, setJustAdded] = useState(false)

  function handleAddToCart() {
    addItem({ id: item.id, name: item.name, price: item.price, imageUrl: item.imageUrl })
    setJustAdded(true)
    window.setTimeout(() => setJustAdded(false), 1200)
  }

  return (
    <Card className="flex flex-col overflow-hidden">
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-(--color-surface-sunken)">
        <img
          src={item.imageUrl}
          alt={item.name}
          loading="lazy"
          className="h-full w-full object-cover"
        />
        {!item.available && (
          <div className="absolute inset-0 flex items-center justify-center bg-(--color-ink)/60">
            <Badge variant="neutral" className="bg-white text-(--color-ink)">
              Sold out
            </Badge>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-display text-lg font-bold leading-tight text-(--color-ink)">
            {item.name}
          </h3>
          <Price amount={item.price} className="shrink-0 font-semibold text-(--color-ink)" />
        </div>

        <p className="line-clamp-2 flex-1 text-sm text-(--color-ink-muted)">
          {item.description}
        </p>

        <Button
          onClick={handleAddToCart}
          disabled={!item.available}
          variant={justAdded ? 'secondary' : 'primary'}
          className="mt-2 w-full"
          aria-label={`Add ${item.name} to cart`}
        >
          {justAdded ? (
            <>
              <Check className="h-4 w-4" /> Added
            </>
          ) : (
            <>
              <Plus className="h-4 w-4" /> Add to cart
            </>
          )}
        </Button>
      </div>
    </Card>
  )
}

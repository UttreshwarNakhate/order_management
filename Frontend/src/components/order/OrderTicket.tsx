import { TornEdge } from './TornEdge'
import { OrderTimeline } from './OrderTimeline'
import { Price } from '@/components/common/Price'
import { Badge } from '@/components/ui/badge'
import type { Order } from '@/types/order.types'

const STATUS_BADGE_VARIANT = {
  ORDER_RECEIVED: 'received',
  PREPARING: 'preparing',
  OUT_FOR_DELIVERY: 'delivery',
  DELIVERED: 'delivered',
} as const

interface OrderTicketProps {
  order: Order
}

export function OrderTicket({ order }: OrderTicketProps) {
  return (
    <div className="mx-auto w-full max-w-md">
      <TornEdge className="h-3 w-full" />
      <div className="bg-(--color-paper) px-6 py-6 shadow-[0_8px_24px_-8px_var(--color-paper-shadow)]">
        <div className="mb-4 flex items-start justify-between gap-3 border-b border-dashed border-(--color-ink-muted)/30 pb-4">
          <div>
            <p className="text-[11px] uppercase tracking-widest text-(--color-ink-muted)">
              Order
            </p>
            <p className="font-mono text-lg font-bold text-(--color-ink)">#{order.id}</p>
          </div>
          <Badge variant={STATUS_BADGE_VARIANT[order.status]}>
            {order.status.replace(/_/g, ' ')}
          </Badge>
        </div>

        <OrderTimeline currentStatus={order.status} />

        <div className="mt-4 border-t border-dashed border-(--color-ink-muted)/30 pt-4">
          <p className="mb-2 text-[11px] uppercase tracking-widest text-(--color-ink-muted)">
            Items
          </p>
          <div className="flex flex-col gap-1 font-mono text-sm text-(--color-ink)">
            {order.items.map((item) => (
              <div key={item.menuItemId} className="flex justify-between">
                <span>
                  {item.quantity} × {item.name}
                </span>
                <Price amount={item.price * item.quantity} />
              </div>
            ))}
          </div>
          <div className="mt-2 flex justify-between border-t border-dashed border-(--color-ink-muted)/30 pt-2 font-mono text-sm font-bold text-(--color-ink)">
            <span>Total</span>
            <Price amount={order.subtotal} />
          </div>
        </div>

        <div className="mt-4 border-t border-dashed border-(--color-ink-muted)/30 pt-4 text-sm text-(--color-ink-muted)">
          <p className="font-semibold text-(--color-ink)">{order.delivery.name}</p>
          <p>{order.delivery.address}</p>
          <p>{order.delivery.phone}</p>
        </div>
      </div>
      <TornEdge className="h-3 w-full rotate-180" />
    </div>
  )
}

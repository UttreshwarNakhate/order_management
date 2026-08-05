import { Check } from 'lucide-react'
import { ORDER_STATUSES, type OrderStatus } from '@/types/order.types'
import {
  ORDER_STATUS_COLOR,
  ORDER_STATUS_LABELS,
  getStatusIndex,
} from '@/constants/orderStatus'
import { cn } from '@/lib/utils'

interface OrderTimelineProps {
  currentStatus: OrderStatus
}

export function OrderTimeline({ currentStatus }: OrderTimelineProps) {
  const currentIndex = getStatusIndex(currentStatus)

  return (
    <ol className="flex flex-col">
      {ORDER_STATUSES.map((status, index) => {
        const isTerminalStage = currentStatus === 'DELIVERED' && index === currentIndex
        const isComplete = index < currentIndex || isTerminalStage
        const isActive = index === currentIndex && !isTerminalStage
        const isLast = index === ORDER_STATUSES.length - 1
        const color = ORDER_STATUS_COLOR[status]

        return (
          <li key={status} className="flex gap-4">
            <div className="flex flex-col items-center">
              <span
                className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 font-mono text-xs font-bold"
                style={{
                  borderColor: isComplete || isActive ? color : 'var(--color-line)',
                  backgroundColor: isComplete ? color : 'transparent',
                  color: isComplete ? '#fff' : isActive ? color : 'var(--color-ink-muted)',
                }}
              >
                {isComplete ? (
                  <Check className="h-4 w-4" aria-hidden="true" />
                ) : (
                  index + 1
                )}
                {isActive && (
                  <span
                    className="absolute inset-0 -z-10 animate-ping rounded-full opacity-40"
                    style={{ backgroundColor: color }}
                    aria-hidden="true"
                  />
                )}
              </span>
              {!isLast && (
                <span
                  className={cn('w-0.5 flex-1 min-h-8')}
                  style={{
                    backgroundColor: isComplete ? color : 'var(--color-line)',
                  }}
                  aria-hidden="true"
                />
              )}
            </div>

            <div className={cn('pb-8', isLast && 'pb-0')}>
              <p
                className="font-display text-base font-bold"
                style={{ color: isComplete || isActive ? 'var(--color-ink)' : 'var(--color-ink-muted)' }}
              >
                {ORDER_STATUS_LABELS[status]}
              </p>
              {isActive && (
                <p className="text-xs text-(--color-ink-muted)">In progress…</p>
              )}
            </div>
          </li>
        )
      })}
    </ol>
  )
}

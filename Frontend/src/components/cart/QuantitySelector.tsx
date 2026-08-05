import { Minus, Plus } from 'lucide-react'
import { cn } from '@/lib/utils'

interface QuantitySelectorProps {
  quantity: number
  onIncrement: () => void
  onDecrement: () => void
  itemName: string
  className?: string
}

export function QuantitySelector({
  quantity,
  onIncrement,
  onDecrement,
  itemName,
  className,
}: QuantitySelectorProps) {
  return (
    <div
      className={cn(
        'flex items-center gap-1 rounded-md border border-(--color-line) bg-(--color-surface-raised)',
        className,
      )}
    >
      <button
        type="button"
        onClick={onDecrement}
        aria-label={`Decrease quantity of ${itemName}`}
        className="flex h-8 w-8 items-center justify-center rounded-l-md text-(--color-ink) transition-colors hover:bg-(--color-surface-sunken) focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--color-flame)"
      >
        <Minus className="h-3.5 w-3.5" />
      </button>
      <span className="w-6 text-center font-mono text-sm tabular-nums" aria-live="polite">
        {quantity}
      </span>
      <button
        type="button"
        onClick={onIncrement}
        aria-label={`Increase quantity of ${itemName}`}
        className="flex h-8 w-8 items-center justify-center rounded-r-md text-(--color-ink) transition-colors hover:bg-(--color-surface-sunken) focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--color-flame)"
      >
        <Plus className="h-3.5 w-3.5" />
      </button>
    </div>
  )
}

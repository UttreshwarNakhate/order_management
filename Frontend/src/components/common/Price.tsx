import { formatCurrency } from '@/utils/currency'
import { cn } from '@/lib/utils'

interface PriceProps {
  amount: number
  className?: string
  /** Uses the monospace ticket font — for receipt/checkout-style totals. */
  mono?: boolean
}

export function Price({ amount, className, mono = false }: PriceProps) {
  return (
    <span className={cn(mono && 'font-mono tabular-nums', className)}>
      {formatCurrency(amount)}
    </span>
  )
}

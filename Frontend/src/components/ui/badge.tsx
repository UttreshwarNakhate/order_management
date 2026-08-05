import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const badgeVariants = cva(
  'inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold',
  {
    variants: {
      variant: {
        neutral: 'bg-(--color-surface-sunken) text-(--color-ink-muted)',
        received: 'bg-(--color-received)/15 text-(--color-received)',
        preparing: 'bg-(--color-amber)/15 text-(--color-amber-dark)',
        delivery: 'bg-(--color-flame)/15 text-(--color-flame-dark)',
        delivered: 'bg-(--color-herb)/15 text-(--color-herb-dark)',
        danger: 'bg-(--color-danger-bg) text-(--color-danger)',
      },
    },
    defaultVariants: {
      variant: 'neutral',
    },
  },
)

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />
}

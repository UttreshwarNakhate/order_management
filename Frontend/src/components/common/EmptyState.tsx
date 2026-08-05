import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface EmptyStateProps {
  icon?: ReactNode
  title: string
  hint?: string
  action?: ReactNode
  className?: string
}

export function EmptyState({ icon, title, hint, action, className }: EmptyStateProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-(--color-line) py-16 text-center',
        className,
      )}
    >
      {icon && <div className="mb-1 text-(--color-ink-muted)">{icon}</div>}
      <p className="font-display text-lg font-bold text-(--color-ink)">{title}</p>
      {hint && <p className="max-w-xs text-sm text-(--color-ink-muted)">{hint}</p>}
      {action && <div className="mt-3">{action}</div>}
    </div>
  )
}

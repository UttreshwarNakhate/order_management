import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface PageHeaderProps {
  title: string
  description?: string
  action?: ReactNode
  className?: string
}

export function PageHeader({ title, description, action, className }: PageHeaderProps) {
  return (
    <div className={cn('flex items-start justify-between gap-4', className)}>
      <div>
        <h1 className="font-display text-3xl font-bold text-(--color-ink)">{title}</h1>
        {description && (
          <p className="mt-1 text-sm text-(--color-ink-muted)">{description}</p>
        )}
      </div>
      {action}
    </div>
  )
}

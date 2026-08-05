import { AlertTriangle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

interface ErrorStateProps {
  title: string
  hint?: string
  onRetry?: () => void
  className?: string
}

export function ErrorState({ title, hint, onRetry, className }: ErrorStateProps) {
  return (
    <div
      role="alert"
      className={cn(
        'flex flex-col items-center justify-center gap-2 rounded-lg border border-(--color-danger-bg) bg-(--color-danger-bg)/40 py-16 text-center',
        className,
      )}
    >
      <AlertTriangle className="mb-1 h-6 w-6 text-(--color-danger)" aria-hidden="true" />
      <p className="font-display text-lg font-bold text-(--color-ink)">{title}</p>
      {hint && <p className="max-w-xs text-sm text-(--color-ink-muted)">{hint}</p>}
      {onRetry && (
        <Button variant="secondary" size="sm" onClick={onRetry} className="mt-3">
          Try again
        </Button>
      )}
    </div>
  )
}

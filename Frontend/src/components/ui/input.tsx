import * as React from 'react'
import { cn } from '@/lib/utils'

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  invalid?: boolean
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, invalid, ...props }, ref) => {
    return (
      <input
        ref={ref}
        aria-invalid={invalid || undefined}
        className={cn(
          'flex h-10 w-full rounded-md border bg-(--color-surface-raised) px-3 text-sm text-(--color-ink)',
          'border-(--color-line) placeholder:text-(--color-ink-muted)',
          'transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--color-flame)',
          'disabled:cursor-not-allowed disabled:opacity-50',
          invalid &&
            'border-(--color-danger) focus-visible:ring-(--color-danger)',
          className,
        )}
        {...props}
      />
    )
  },
)
Input.displayName = 'Input'

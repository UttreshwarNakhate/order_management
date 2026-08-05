import { Link } from 'react-router-dom'
import { LogOut, ShoppingCart, UtensilsCrossed } from 'lucide-react'
import { APP_ROUTES } from '@/constants/routes'
import { useCartTotals } from '@/store/cart.store'
import { useAuth } from '@/features/auth/hooks/useAuth'
import { useLogout } from '@/features/auth/hooks/useLogout'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export function Navbar() {
  const { itemCount } = useCartTotals()
  const { user } = useAuth()
  const { logout, isLoggingOut } = useLogout()

  return (
    <header className="sticky top-0 z-40 border-b border-(--color-line) bg-(--color-surface)/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4">
        <Link
          to={APP_ROUTES.MENU}
          className="flex items-center gap-2 font-display text-xl font-bold text-(--color-ink)"
        >
          <UtensilsCrossed className="h-5 w-5 text-(--color-flame)" aria-hidden="true" />
          The Order Line
        </Link>

        <div className="flex items-center gap-2">
          {user && (
            <span className="hidden text-sm text-(--color-ink-muted) sm:inline">
              {user.name}
            </span>
          )}

          <Link
            to={APP_ROUTES.CART}
            aria-label={`Cart, ${itemCount} item${itemCount === 1 ? '' : 's'}`}
            className="relative flex h-10 w-10 items-center justify-center rounded-md text-(--color-ink) transition-colors hover:bg-(--color-surface-sunken) focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--color-flame)"
          >
            <ShoppingCart className="h-5 w-5" aria-hidden="true" />
            <span
              className={cn(
                'absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-(--color-flame) px-1 text-[11px] font-bold text-white transition-transform',
                itemCount === 0 && 'scale-0',
              )}
            >
              {itemCount}
            </span>
          </Link>

          <Button
            variant="ghost"
            size="icon"
            aria-label="Log out"
            onClick={() => logout()}
            isLoading={isLoggingOut}
          >
            {!isLoggingOut && <LogOut className="h-4 w-4" aria-hidden="true" />}
          </Button>
        </div>
      </div>
    </header>
  )
}

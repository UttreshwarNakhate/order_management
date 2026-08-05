import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { APP_ROUTES } from '@/constants/routes'

export default function NotFoundPage() {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-24 text-center">
      <p className="font-mono text-sm text-(--color-ink-muted)">404</p>
      <h1 className="font-display text-3xl font-bold text-(--color-ink)">Page not found</h1>
      <p className="max-w-xs text-sm text-(--color-ink-muted)">
        The page you're looking for doesn't exist.
      </p>
      <Button asChild className="mt-2">
        <Link to={APP_ROUTES.MENU}>Back to menu</Link>
      </Button>
    </div>
  )
}

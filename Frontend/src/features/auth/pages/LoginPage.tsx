import { Link } from 'react-router-dom'
import { UtensilsCrossed } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { useLogin } from '../hooks/useLogin'
import { DEMO_CREDENTIALS } from '@/mocks/authDb'
import { APP_ROUTES } from '@/constants/routes'

export default function LoginPage() {
  const { form, onSubmit, isSubmitting, apiError } = useLogin()
  const {
    register,
    formState: { errors },
  } = form

  return (
    <div className="flex min-h-screen items-center justify-center bg-(--color-surface) px-4">
      <div className="w-full max-w-sm">
        <div className="mb-6 flex flex-col items-center gap-2 text-center">
          <UtensilsCrossed className="h-7 w-7 text-(--color-flame)" aria-hidden="true" />
          <h1 className="font-display text-2xl font-bold text-(--color-ink)">The Order Line</h1>
          <p className="text-sm text-(--color-ink-muted)">Sign in to place an order.</p>
        </div>

        <Card>
          <CardContent className="pt-6">
            <form onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  autoComplete="email"
                  placeholder="demo@example.com"
                  invalid={!!errors.email}
                  aria-describedby={errors.email ? 'email-error' : undefined}
                  {...register('email')}
                />
                {errors.email && (
                  <p id="email-error" className="text-xs text-(--color-danger)">
                    {errors.email.message}
                  </p>
                )}
              </div>

              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password">Password</Label>
                  <Link
                    to={APP_ROUTES.FORGOT_PASSWORD}
                    className="text-xs font-medium text-(--color-flame) hover:underline"
                  >
                    Forgot password?
                  </Link>
                </div>
                <Input
                  id="password"
                  type="password"
                  autoComplete="current-password"
                  placeholder="••••••••"
                  invalid={!!errors.password}
                  aria-describedby={errors.password ? 'password-error' : undefined}
                  {...register('password')}
                />
                {errors.password && (
                  <p id="password-error" className="text-xs text-(--color-danger)">
                    {errors.password.message}
                  </p>
                )}
              </div>

              {apiError && (
                <div
                  role="alert"
                  className="rounded-md border border-(--color-danger-bg) bg-(--color-danger-bg)/60 px-3 py-2 text-sm text-(--color-danger)"
                >
                  {apiError.message}
                </div>
              )}

              <Button type="submit" size="lg" isLoading={isSubmitting}>
                {isSubmitting ? 'Signing in…' : 'Sign in'}
              </Button>
            </form>
          </CardContent>
        </Card>

        <p className="mt-4 text-center text-xs text-(--color-ink-muted)">
          Demo account — {DEMO_CREDENTIALS.email} / {DEMO_CREDENTIALS.password}
        </p>
      </div>
    </div>
  )
}

import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Mail } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { APP_ROUTES } from '@/constants/routes'

export default function ForgotPasswordPage() {
  const [submitted, setSubmitted] = useState(false)

  return (
    <div className="flex min-h-screen items-center justify-center bg-(--color-surface) px-4">
      <div className="w-full max-w-sm">
        <div className="mb-6 flex flex-col items-center gap-2 text-center">
          <Mail className="h-7 w-7 text-(--color-flame)" aria-hidden="true" />
          <h1 className="font-display text-2xl font-bold text-(--color-ink)">Reset your password</h1>
        </div>

        <Card>
          <CardContent className="pt-6">
            {submitted ? (
              <p className="text-sm text-(--color-ink-muted)">
                This is a UI placeholder — password reset isn&apos;t implemented in this demo.
                In a real build, this screen would email a reset link.
              </p>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  setSubmitted(true)
                }}
                noValidate
                className="flex flex-col gap-5"
              >
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="reset-email">Email</Label>
                  <Input id="reset-email" type="email" autoComplete="email" placeholder="you@example.com" />
                </div>
                <Button type="submit" size="lg">
                  Send reset link
                </Button>
              </form>
            )}
          </CardContent>
        </Card>

        <Link
          to={APP_ROUTES.LOGIN}
          className="mt-4 flex items-center justify-center gap-1.5 text-sm text-(--color-ink-muted) hover:text-(--color-ink)"
        >
          <ArrowLeft className="h-4 w-4" /> Back to sign in
        </Link>
      </div>
    </div>
  )
}

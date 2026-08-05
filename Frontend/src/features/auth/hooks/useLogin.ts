import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { authService } from '../services/auth.service'
import { useAuthStore } from '../store/auth.store'
import { loginSchema, type LoginFormValues } from '../schemas/login.schema'
import type { ApiError } from '@/types/api.types'

export function useLogin() {
  const setSession = useAuthStore((state) => state.setSession)

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  })

  const loginMutation = useMutation({
    mutationFn: authService.login,
    // No explicit navigation here on purpose: setting the session flips
    // this page's own PublicRoute guard to "authenticated", and that
    // guard is the single place that decides where to send the user
    // next (back to whatever page they originally wanted, via
    // location.state.from). Navigating explicitly here too raced with
    // that guard's own redirect and unpredictably won or lost — see
    // PublicRoute.tsx.
    onSuccess: ({ user, tokens }) => {
      setSession(user, tokens)
    },
  })

  return {
    form,
    onSubmit: form.handleSubmit((values) => loginMutation.mutate(values)),
    isSubmitting: loginMutation.isPending,
    apiError: loginMutation.error as ApiError | null,
  }
}

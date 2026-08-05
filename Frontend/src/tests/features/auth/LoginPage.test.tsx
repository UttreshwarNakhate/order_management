import { beforeEach, describe, expect, it } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import { QueryClientProvider } from '@tanstack/react-query'
import { createTestQueryClient } from '@/tests/test-utils'
import { useAuthStore } from '@/features/auth/store/auth.store'
import { DEMO_CREDENTIALS } from '@/mocks/authDb'
import { PublicRoute } from '@/routes/PublicRoute'
import LoginPage from '@/features/auth/pages/LoginPage'

function renderLogin(initialPath = '/login') {
  const queryClient = createTestQueryClient()
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[initialPath]}>
        <Routes>
          <Route element={<PublicRoute />}>
            <Route path="/login" element={<LoginPage />} />
          </Route>
          <Route path="/" element={<div>Menu Stub</div>} />
          <Route path="/checkout" element={<div>Checkout Stub</div>} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

describe('LoginPage', () => {
  beforeEach(() => {
    useAuthStore.setState({ user: null, accessToken: null, refreshToken: null, status: 'unauthenticated' })
  })

  it('shows validation errors for empty fields', async () => {
    renderLogin()
    await userEvent.click(screen.getByRole('button', { name: /sign in/i }))

    expect(await screen.findByText('Email is required')).toBeInTheDocument()
    expect(screen.getByText('Password is required')).toBeInTheDocument()
  })

  it('shows an error for invalid credentials', async () => {
    renderLogin()
    await userEvent.type(screen.getByLabelText(/email/i), 'demo@example.com')
    await userEvent.type(screen.getByLabelText(/password/i), 'wrong-password')
    await userEvent.click(screen.getByRole('button', { name: /sign in/i }))

    expect(await screen.findByText(/invalid email or password/i)).toBeInTheDocument()
  })

  it('logs in successfully and navigates into the app', async () => {
    renderLogin()
    await userEvent.type(screen.getByLabelText(/email/i), DEMO_CREDENTIALS.email)
    await userEvent.type(screen.getByLabelText(/password/i), DEMO_CREDENTIALS.password)
    await userEvent.click(screen.getByRole('button', { name: /sign in/i }))

    await waitFor(() => {
      expect(screen.getByText('Menu Stub')).toBeInTheDocument()
    })
    expect(useAuthStore.getState().status).toBe('authenticated')
    expect(useAuthStore.getState().user?.email).toBe(DEMO_CREDENTIALS.email)
  })

  it('redirects back to the originally-requested page after login', async () => {
    const queryClient = createTestQueryClient()
    render(
      <QueryClientProvider client={queryClient}>
        <MemoryRouter
          initialEntries={[{ pathname: '/login', state: { from: { pathname: '/checkout' } } }]}
        >
          <Routes>
            <Route element={<PublicRoute />}>
              <Route path="/login" element={<LoginPage />} />
            </Route>
            <Route path="/checkout" element={<div>Checkout Stub</div>} />
          </Routes>
        </MemoryRouter>
      </QueryClientProvider>,
    )

    await userEvent.type(screen.getByLabelText(/email/i), DEMO_CREDENTIALS.email)
    await userEvent.type(screen.getByLabelText(/password/i), DEMO_CREDENTIALS.password)
    await userEvent.click(screen.getByRole('button', { name: /sign in/i }))

    await waitFor(() => {
      expect(screen.getByText('Checkout Stub')).toBeInTheDocument()
    })
  })
})

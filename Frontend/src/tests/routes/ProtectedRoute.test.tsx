import { beforeEach, describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import { useAuthStore } from '@/features/auth/store/auth.store'
import { ProtectedRoute } from '@/routes/ProtectedRoute'

function renderProtected() {
  return render(
    <MemoryRouter initialEntries={['/cart']}>
      <Routes>
        <Route element={<ProtectedRoute />}>
          <Route path="/cart" element={<div>Protected Cart Page</div>} />
        </Route>
        <Route path="/login" element={<div>Login Stub</div>} />
      </Routes>
    </MemoryRouter>,
  )
}

describe('ProtectedRoute', () => {
  beforeEach(() => {
    useAuthStore.setState({ user: null, accessToken: null, refreshToken: null, status: 'idle' })
  })

  it('shows a loader while the session status is still being determined', () => {
    useAuthStore.setState({ status: 'loading' })
    renderProtected()
    expect(screen.getByText('Checking your session…')).toBeInTheDocument()
  })

  it('redirects to login when unauthenticated', () => {
    useAuthStore.setState({ status: 'unauthenticated' })
    renderProtected()
    expect(screen.getByText('Login Stub')).toBeInTheDocument()
  })

  it('renders the protected content when authenticated', () => {
    useAuthStore.setState({ status: 'authenticated' })
    renderProtected()
    expect(screen.getByText('Protected Cart Page')).toBeInTheDocument()
  })
})

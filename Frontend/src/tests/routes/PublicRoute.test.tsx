import { beforeEach, describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import { useAuthStore } from '@/features/auth/store/auth.store'
import { PublicRoute } from '@/routes/PublicRoute'

function renderPublic() {
  return render(
    <MemoryRouter initialEntries={['/login']}>
      <Routes>
        <Route element={<PublicRoute />}>
          <Route path="/login" element={<div>Login Page Stub</div>} />
        </Route>
        <Route path="/" element={<div>Menu Stub</div>} />
      </Routes>
    </MemoryRouter>,
  )
}

describe('PublicRoute', () => {
  beforeEach(() => {
    useAuthStore.setState({ user: null, accessToken: null, refreshToken: null, status: 'idle' })
  })

  it('shows a loader while the session status is still being determined', () => {
    useAuthStore.setState({ status: 'loading' })
    renderPublic()
    expect(screen.getByText('Checking your session…')).toBeInTheDocument()
  })

  it('renders the login page when unauthenticated', () => {
    useAuthStore.setState({ status: 'unauthenticated' })
    renderPublic()
    expect(screen.getByText('Login Page Stub')).toBeInTheDocument()
  })

  it('redirects already-authenticated users away from login', () => {
    useAuthStore.setState({ status: 'authenticated' })
    renderPublic()
    expect(screen.getByText('Menu Stub')).toBeInTheDocument()
  })

  it('redirects to the originally-requested page when location.state.from is set', () => {
    useAuthStore.setState({ status: 'authenticated' })
    render(
      <MemoryRouter
        initialEntries={[{ pathname: '/login', state: { from: { pathname: '/checkout' } } }]}
      >
        <Routes>
          <Route element={<PublicRoute />}>
            <Route path="/login" element={<div>Login Page Stub</div>} />
          </Route>
          <Route path="/" element={<div>Menu Stub</div>} />
          <Route path="/checkout" element={<div>Checkout Stub</div>} />
        </Routes>
      </MemoryRouter>,
    )
    expect(screen.getByText('Checkout Stub')).toBeInTheDocument()
  })
})

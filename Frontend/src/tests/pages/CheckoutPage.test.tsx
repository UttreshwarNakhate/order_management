import { beforeEach, describe, expect, it } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Routes, Route, useParams } from 'react-router-dom'
import { QueryClientProvider } from '@tanstack/react-query'
import { useCartStore } from '@/store/cart.store'
import { createTestQueryClient } from '@/tests/test-utils'
import CheckoutPage from '@/pages/CheckoutPage'

const MARGHERITA = { id: 'itm_margherita', name: 'Margherita Pizza', price: 14.5, imageUrl: 'img.jpg' }

function OrderTrackingStub() {
  const { id } = useParams<{ id: string }>()
  return <div>Order Tracking Stub for {id}</div>
}

function renderCheckout() {
  const queryClient = createTestQueryClient()
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={['/checkout']}>
        <Routes>
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/cart" element={<div>Cart Page Stub</div>} />
          <Route path="/order/:id" element={<OrderTrackingStub />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

describe('CheckoutPage', () => {
  beforeEach(() => {
    useCartStore.setState({ items: [] })
  })

  it('redirects to the cart when there is nothing to check out', () => {
    renderCheckout()
    expect(screen.getByText('Cart Page Stub')).toBeInTheDocument()
  })

  describe('with items in the cart', () => {
    beforeEach(() => {
      useCartStore.getState().addItem(MARGHERITA, 2)
    })

    it('shows validation errors for empty required fields', async () => {
      renderCheckout()
      await userEvent.click(screen.getByRole('button', { name: /place order/i }))

      expect(await screen.findByText('Name is required')).toBeInTheDocument()
      expect(screen.getByText('Address is required')).toBeInTheDocument()
      expect(screen.getByText('Phone number is required')).toBeInTheDocument()
    })

    it('shows a validation error for an invalid phone number', async () => {
      renderCheckout()
      await userEvent.type(screen.getByLabelText(/full name/i), 'Jordan Lee')
      await userEvent.type(screen.getByLabelText(/delivery address/i), '123 Market Street')
      await userEvent.type(screen.getByLabelText(/phone number/i), 'abc')
      await userEvent.click(screen.getByRole('button', { name: /place order/i }))

      expect(await screen.findByText('Enter a valid phone number')).toBeInTheDocument()
    })

    it('places the order and navigates to order tracking on valid submission', async () => {
      renderCheckout()
      await userEvent.type(screen.getByLabelText(/full name/i), 'Jordan Lee')
      await userEvent.type(screen.getByLabelText(/delivery address/i), '123 Market Street')
      await userEvent.type(screen.getByLabelText(/phone number/i), '555-123-4567')
      await userEvent.click(screen.getByRole('button', { name: /place order/i }))

      await waitFor(() => {
        expect(screen.getByText(/Order Tracking Stub for ord_/)).toBeInTheDocument()
      })
    })
  })
})

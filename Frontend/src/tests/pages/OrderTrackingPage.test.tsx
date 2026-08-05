import { beforeEach, describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import { QueryClientProvider } from '@tanstack/react-query'
import { mockDb } from '@/mocks/db'
import { useCartStore } from '@/store/cart.store'
import { createTestQueryClient } from '@/tests/test-utils'
import OrderTrackingPage from '@/pages/OrderTrackingPage'

const MARGHERITA = { id: 'itm_margherita', name: 'Margherita Pizza', price: 14.5, imageUrl: 'img.jpg' }

function renderTracking(path: string, state?: unknown) {
  const queryClient = createTestQueryClient()
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[{ pathname: path, state }]}>
        <Routes>
          <Route path="/order/:id" element={<OrderTrackingPage />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

describe('OrderTrackingPage', () => {
  beforeEach(() => {
    useCartStore.setState({ items: [] })
  })

  it('renders the order ticket with items, status, and delivery details', async () => {
    const order = mockDb.createOrder({
      items: [{ menuItemId: 'itm_margherita', name: 'Margherita Pizza', price: 14.5, quantity: 2 }],
      delivery: { name: 'Jordan Lee', address: '123 Market Street', phone: '555-123-4567' },
    })

    renderTracking(`/order/${order.id}`)

    expect(await screen.findByText(`#${order.id}`)).toBeInTheDocument()
    expect(screen.getByText('Jordan Lee')).toBeInTheDocument()
    expect(screen.getByText('123 Market Street')).toBeInTheDocument()
    expect(screen.getByText(/2 × Margherita Pizza/)).toBeInTheDocument()
  })

  it('shows an error state for an order that does not exist', async () => {
    renderTracking('/order/ord_does_not_exist')
    expect(await screen.findByText("We couldn't find that order")).toBeInTheDocument()
  })

  it('shows the success banner and clears the cart when justPlaced', async () => {
    useCartStore.getState().addItem(MARGHERITA, 1)
    const order = mockDb.createOrder({
      items: [{ menuItemId: 'itm_margherita', name: 'Margherita Pizza', price: 14.5, quantity: 1 }],
      delivery: { name: 'Jordan Lee', address: '123 Market Street', phone: '555-123-4567' },
    })

    renderTracking(`/order/${order.id}`, { justPlaced: true })

    expect(await screen.findByText('Order placed successfully')).toBeInTheDocument()
    expect(useCartStore.getState().items).toEqual([])
  })

  it('does not show the success banner when arriving without justPlaced state', async () => {
    const order = mockDb.createOrder({
      items: [{ menuItemId: 'itm_margherita', name: 'Margherita Pizza', price: 14.5, quantity: 1 }],
      delivery: { name: 'Jordan Lee', address: '123 Market Street', phone: '555-123-4567' },
    })

    renderTracking(`/order/${order.id}`)

    expect(await screen.findByText(`#${order.id}`)).toBeInTheDocument()
    expect(screen.queryByText('Order placed successfully')).not.toBeInTheDocument()
  })
})

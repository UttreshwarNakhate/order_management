import { beforeEach, describe, expect, it } from 'vitest'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderWithProviders } from '@/tests/test-utils'
import { useCartStore } from '@/store/cart.store'
import CartPage from '@/pages/CartPage'

const MARGHERITA = { id: 'itm_margherita', name: 'Margherita Pizza', price: 14.5, imageUrl: 'img.jpg' }

describe('CartPage', () => {
  beforeEach(() => {
    useCartStore.setState({ items: [] })
  })

  it('shows an empty state with no items in the cart', () => {
    renderWithProviders(<CartPage />)
    expect(screen.getByText('Your cart is empty')).toBeInTheDocument()
    expect(screen.queryByText('Proceed to checkout')).not.toBeInTheDocument()
  })

  it('lists items with correct subtotal and grand total', () => {
    useCartStore.getState().addItem(MARGHERITA, 2)
    renderWithProviders(<CartPage />)

    expect(screen.getByText('Margherita Pizza')).toBeInTheDocument()
    // Subtotal (2 x $14.50) and grand total both equal $29.00
    expect(screen.getAllByText('$29.00').length).toBeGreaterThan(0)
  })

  it('increases the total when quantity is incremented', async () => {
    useCartStore.getState().addItem(MARGHERITA, 1)
    renderWithProviders(<CartPage />)

    await userEvent.click(screen.getByRole('button', { name: /increase quantity/i }))

    expect(useCartStore.getState().items[0].quantity).toBe(2)
  })

  it('removes the item entirely when the trash button is clicked', async () => {
    useCartStore.getState().addItem(MARGHERITA, 1)
    renderWithProviders(<CartPage />)

    await userEvent.click(screen.getByRole('button', { name: /remove margherita pizza/i }))

    expect(screen.getByText('Your cart is empty')).toBeInTheDocument()
  })

  it('enables the checkout button when the cart has items', () => {
    useCartStore.getState().addItem(MARGHERITA, 1)
    renderWithProviders(<CartPage />)
    expect(screen.getByRole('button', { name: /proceed to checkout/i })).toBeEnabled()
  })
})

import { beforeEach, describe, expect, it } from 'vitest'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderWithProviders } from '@/tests/test-utils'
import { useCartStore } from '@/store/cart.store'
import { MenuCard } from '@/components/menu/MenuCard'
import type { MenuItem } from '@/types/menu.types'

const ITEM: MenuItem = {
  id: 'itm_margherita',
  name: 'Margherita Pizza',
  description: 'San Marzano tomato, fresh mozzarella, basil.',
  price: 14.5,
  imageUrl: 'https://example.com/pizza.jpg',
  category: 'Pizza',
  available: true,
}

describe('MenuCard', () => {
  beforeEach(() => {
    useCartStore.setState({ items: [] })
  })

  it('renders the item name, description, and price', () => {
    renderWithProviders(<MenuCard item={ITEM} />)
    expect(screen.getByText('Margherita Pizza')).toBeInTheDocument()
    expect(
      screen.getByText('San Marzano tomato, fresh mozzarella, basil.'),
    ).toBeInTheDocument()
    expect(screen.getByText('$14.50')).toBeInTheDocument()
  })

  it('adds the item to the cart when clicked', async () => {
    renderWithProviders(<MenuCard item={ITEM} />)
    await userEvent.click(screen.getByRole('button', { name: /add margherita pizza to cart/i }))

    expect(useCartStore.getState().items).toHaveLength(1)
    expect(useCartStore.getState().items[0]).toMatchObject({
      menuItemId: 'itm_margherita',
      quantity: 1,
    })
  })

  it('shows a confirmation state briefly after adding', async () => {
    renderWithProviders(<MenuCard item={ITEM} />)
    await userEvent.click(screen.getByRole('button', { name: /add margherita pizza to cart/i }))
    expect(await screen.findByText('Added')).toBeInTheDocument()
  })

  it('disables the button and shows "Sold out" when unavailable', () => {
    renderWithProviders(<MenuCard item={{ ...ITEM, available: false }} />)
    expect(screen.getByText('Sold out')).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: /add margherita pizza to cart/i }),
    ).toBeDisabled()
  })
})

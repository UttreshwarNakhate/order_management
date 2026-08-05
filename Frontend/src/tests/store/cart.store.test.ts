import { beforeEach, describe, expect, it } from 'vitest'
import { useCartStore } from '@/store/cart.store'

const MARGHERITA = { id: 'itm_margherita', name: 'Margherita Pizza', price: 14.5, imageUrl: 'img.jpg' }
const PEPPERONI = { id: 'itm_pepperoni', name: 'Pepperoni Pizza', price: 16, imageUrl: 'img2.jpg' }

describe('useCartStore', () => {
  beforeEach(() => {
    useCartStore.setState({ items: [] })
  })

  it('starts empty', () => {
    expect(useCartStore.getState().items).toEqual([])
  })

  it('adds a new item with quantity 1 by default', () => {
    useCartStore.getState().addItem(MARGHERITA)
    const { items } = useCartStore.getState()
    expect(items).toHaveLength(1)
    expect(items[0]).toMatchObject({ menuItemId: 'itm_margherita', quantity: 1 })
  })

  it('increases quantity instead of duplicating when adding the same item twice', () => {
    useCartStore.getState().addItem(MARGHERITA)
    useCartStore.getState().addItem(MARGHERITA)
    const { items } = useCartStore.getState()
    expect(items).toHaveLength(1)
    expect(items[0].quantity).toBe(2)
  })

  it('tracks multiple distinct items independently', () => {
    useCartStore.getState().addItem(MARGHERITA)
    useCartStore.getState().addItem(PEPPERONI, 2)
    const { items } = useCartStore.getState()
    expect(items).toHaveLength(2)
    expect(items.find((i) => i.menuItemId === 'itm_pepperoni')?.quantity).toBe(2)
  })

  it('increments quantity via incrementQuantity', () => {
    useCartStore.getState().addItem(MARGHERITA)
    useCartStore.getState().incrementQuantity('itm_margherita')
    expect(useCartStore.getState().items[0].quantity).toBe(2)
  })

  it('decrements quantity via decrementQuantity', () => {
    useCartStore.getState().addItem(MARGHERITA, 3)
    useCartStore.getState().decrementQuantity('itm_margherita')
    expect(useCartStore.getState().items[0].quantity).toBe(2)
  })

  it('removes the item once quantity is decremented to zero', () => {
    useCartStore.getState().addItem(MARGHERITA, 1)
    useCartStore.getState().decrementQuantity('itm_margherita')
    expect(useCartStore.getState().items).toHaveLength(0)
  })

  it('removes an item explicitly via removeItem', () => {
    useCartStore.getState().addItem(MARGHERITA)
    useCartStore.getState().addItem(PEPPERONI)
    useCartStore.getState().removeItem('itm_margherita')
    const { items } = useCartStore.getState()
    expect(items).toHaveLength(1)
    expect(items[0].menuItemId).toBe('itm_pepperoni')
  })

  it('clears the entire cart via clearCart', () => {
    useCartStore.getState().addItem(MARGHERITA)
    useCartStore.getState().addItem(PEPPERONI)
    useCartStore.getState().clearCart()
    expect(useCartStore.getState().items).toEqual([])
  })
})

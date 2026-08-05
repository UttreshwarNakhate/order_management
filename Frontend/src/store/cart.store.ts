import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { STORAGE_KEYS } from '@/constants/storageKeys'
import {
  calculateGrandTotal,
  calculateItemCount,
} from '@/utils/calculations'
import type { AddToCartInput, CartItem } from '@/types/cart.types'

interface CartState {
  items: CartItem[]
  addItem: (item: AddToCartInput, quantity?: number) => void
  incrementQuantity: (menuItemId: string) => void
  decrementQuantity: (menuItemId: string) => void
  removeItem: (menuItemId: string) => void
  clearCart: () => void
}

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      items: [],

      addItem: (item, quantity = 1) =>
        set((state) => {
          const existing = state.items.find((i) => i.menuItemId === item.id)

          if (existing) {
            return {
              items: state.items.map((i) =>
                i.menuItemId === item.id
                  ? { ...i, quantity: i.quantity + quantity }
                  : i,
              ),
            }
          }

          return {
            items: [
              ...state.items,
              {
                menuItemId: item.id,
                name: item.name,
                price: item.price,
                imageUrl: item.imageUrl,
                quantity,
              },
            ],
          }
        }),

      incrementQuantity: (menuItemId) =>
        set((state) => ({
          items: state.items.map((i) =>
            i.menuItemId === menuItemId
              ? { ...i, quantity: i.quantity + 1 }
              : i,
          ),
        })),

      decrementQuantity: (menuItemId) =>
        set((state) => ({
          items: state.items
            .map((i) =>
              i.menuItemId === menuItemId
                ? { ...i, quantity: i.quantity - 1 }
                : i,
            )
            .filter((i) => i.quantity > 0),
        })),

      removeItem: (menuItemId) =>
        set((state) => ({
          items: state.items.filter((i) => i.menuItemId !== menuItemId),
        })),

      clearCart: () => set({ items: [] }),
    }),
    {
      name: STORAGE_KEYS.CART,
      partialize: (state) => ({ items: state.items }),
    },
  ),
)

/** Derived totals, kept out of the store so they're never stale/duplicated. */
export function useCartTotals() {
  const items = useCartStore((state) => state.items)
  return {
    itemCount: calculateItemCount(items),
    subtotal: calculateGrandTotal(items),
  }
}

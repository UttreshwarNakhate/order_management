import { ORDER_STATUSES } from '@/types/order.types'
import type { MenuItem } from '@/types/menu.types'
import type { CreateOrderPayload, Order, OrderStatus } from '@/types/order.types'

/**
 * Dev-only in-memory backend. Stands in for the real REST API described
 * in the assignment (GET /menu, POST /orders, GET /orders/:id) so the UI
 * is fully demoable before a real backend exists. Swap VITE_API_BASE_URL
 * to point at a real server and set VITE_ENABLE_MOCKS=false to disable.
 */

export const MENU_ITEMS: MenuItem[] = [
  {
    id: 'itm_margherita',
    name: 'Margherita Pizza',
    description: 'San Marzano tomato, fresh mozzarella, basil, wood-fired crust.',
    price: 14.5,
    imageUrl:
      'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=600&q=80',
    category: 'Pizza',
    available: true,
  },
  {
    id: 'itm_pepperoni',
    name: 'Pepperoni Pizza',
    description: 'Double pepperoni, mozzarella, tomato sauce, oregano.',
    price: 16.0,
    imageUrl:
      'https://images.unsplash.com/photo-1628840042765-356cda07504e?w=600&q=80',
    category: 'Pizza',
    available: true,
  },
  {
    id: 'itm_classic_burger',
    name: 'Classic Smash Burger',
    description: 'Two smashed beef patties, cheddar, pickles, house sauce.',
    price: 12.0,
    imageUrl:
      'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600&q=80',
    category: 'Burgers',
    available: true,
  },
  {
    id: 'itm_bbq_burger',
    name: 'Smoky BBQ Burger',
    description: 'Beef patty, smoked bacon, cheddar, crispy onions, BBQ glaze.',
    price: 13.5,
    imageUrl:
      'https://images.unsplash.com/photo-1553979459-d2229ba7433b?w=600&q=80',
    category: 'Burgers',
    available: true,
  },
  {
    id: 'itm_caesar_salad',
    name: 'Chicken Caesar Salad',
    description: 'Grilled chicken, romaine, parmesan, croutons, house dressing.',
    price: 11.0,
    imageUrl:
      'https://images.unsplash.com/photo-1550304943-4f24f54ddde9?w=600&q=80',
    category: 'Salads',
    available: true,
  },
  {
    id: 'itm_pad_thai',
    name: 'Pad Thai',
    description: 'Rice noodles, tamarind sauce, egg, peanuts, bean sprouts.',
    price: 13.0,
    imageUrl:
      'https://images.unsplash.com/photo-1559314809-0d155014e29e?w=600&q=80',
    category: 'Noodles',
    available: true,
  },
  {
    id: 'itm_loaded_fries',
    name: 'Loaded Fries',
    description: 'Crispy fries, melted cheddar, bacon bits, scallion, ranch.',
    price: 8.5,
    imageUrl:
      'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=600&q=80',
    category: 'Sides',
    available: true,
  },
  {
    id: 'itm_chocolate_shake',
    name: 'Chocolate Milkshake',
    description: 'Hand-spun vanilla ice cream, cocoa, whipped cream.',
    price: 6.5,
    imageUrl:
      'https://images.unsplash.com/photo-1541658016709-82535e94bc69?w=600&q=80',
    category: 'Drinks',
    available: false,
  },
]

const orders = new Map<string, Order>()
const timers = new Map<string, ReturnType<typeof setTimeout>>()

/** How long each simulated kitchen stage takes, in ms. Kept short for demo purposes. */
const STAGE_DURATION_MS = 8000

function nextStatus(status: OrderStatus): OrderStatus | null {
  const index = ORDER_STATUSES.indexOf(status)
  const next = ORDER_STATUSES[index + 1]
  return next ?? null
}

function scheduleProgression(orderId: string) {
  const timer = setTimeout(() => {
    const order = orders.get(orderId)
    if (!order) return

    const next = nextStatus(order.status)
    if (!next) return

    orders.set(orderId, {
      ...order,
      status: next,
      updatedAt: new Date().toISOString(),
    })

    if (next !== 'DELIVERED') {
      scheduleProgression(orderId)
    }
  }, STAGE_DURATION_MS)

  timers.set(orderId, timer)
}

export const mockDb = {
  getMenu(): MenuItem[] {
    return MENU_ITEMS
  },

  createOrder(payload: CreateOrderPayload): Order {
    const now = new Date().toISOString()
    const subtotal = payload.items.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0,
    )

    const order: Order = {
      id: `ord_${Math.random().toString(36).slice(2, 10)}`,
      items: payload.items,
      subtotal: Math.round(subtotal * 100) / 100,
      status: 'ORDER_RECEIVED',
      delivery: payload.delivery,
      createdAt: now,
      updatedAt: now,
    }

    orders.set(order.id, order)
    scheduleProgression(order.id)
    return order
  },

  getOrderById(id: string): Order | null {
    return orders.get(id) ?? null
  },
}

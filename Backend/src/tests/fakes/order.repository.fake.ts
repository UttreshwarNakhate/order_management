import { randomUUID } from 'node:crypto'
import type {
  CreateOrderInput,
  IOrderRepository,
  OrderListFilters,
  OrderListParams,
} from '../../interfaces/order-repository.interface.js'
import type { Order, OrderStatus } from '../../types/order.types.js'

function matchesFilters(order: Order, filters: OrderListFilters): boolean {
  if (filters.userId !== undefined && order.userId !== filters.userId) return false
  if (filters.status && order.status !== filters.status) return false
  return true
}

export class FakeOrderRepository implements IOrderRepository {
  private orders = new Map<string, Order>()

  async create(data: CreateOrderInput): Promise<Order> {
    const now = new Date()
    const orderId = randomUUID()

    const order: Order = {
      id: orderId,
      customerName: data.customerName,
      address: data.address,
      phone: data.phone,
      status: 'ORDER_RECEIVED',
      total: data.total,
      userId: data.userId,
      createdAt: now,
      updatedAt: now,
      items: data.items.map((item) => ({ id: randomUUID(), orderId, ...item })),
    }

    this.orders.set(order.id, order)
    return Promise.resolve(order)
  }

  async findMany(params: OrderListParams): Promise<Order[]> {
    const filtered = [...this.orders.values()]
      .filter((order) => matchesFilters(order, params))
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
    return Promise.resolve(filtered.slice(params.skip, params.skip + params.limit))
  }

  async count(filters: OrderListFilters): Promise<number> {
    const filtered = [...this.orders.values()].filter((order) => matchesFilters(order, filters))
    return Promise.resolve(filtered.length)
  }

  async findById(id: string): Promise<Order | null> {
    return Promise.resolve(this.orders.get(id) ?? null)
  }

  async updateStatus(id: string, status: OrderStatus): Promise<Order | null> {
    const existing = this.orders.get(id)
    if (!existing) return Promise.resolve(null)

    const updated: Order = { ...existing, status, updatedAt: new Date() }
    this.orders.set(id, updated)
    return Promise.resolve(updated)
  }

  async delete(id: string): Promise<boolean> {
    return Promise.resolve(this.orders.delete(id))
  }

  /** Test-only helper. */
  seed(order: Order): void {
    this.orders.set(order.id, order)
  }
}

import type { Order, OrderStatus } from '../types/order.types.js'

export interface CreateOrderItemData {
  menuId: string
  quantity: number
  price: number
  subtotal: number
}

export interface CreateOrderInput {
  customerName: string
  address: string
  phone: string
  total: number
  userId: string | null
  items: CreateOrderItemData[]
}

export interface OrderListFilters {
  userId?: string
  status?: OrderStatus
}

export interface OrderListParams extends OrderListFilters {
  skip: number
  limit: number
}

export interface IOrderRepository {
  /**
   * Creates the order and its items as a single atomic operation — an
   * order must never exist without its items, or vice versa.
   */
  create(data: CreateOrderInput): Promise<Order>
  findMany(params: OrderListParams): Promise<Order[]>
  count(filters: OrderListFilters): Promise<number>
  findById(id: string): Promise<Order | null>
  updateStatus(id: string, status: OrderStatus): Promise<Order | null>
  delete(id: string): Promise<boolean>
}

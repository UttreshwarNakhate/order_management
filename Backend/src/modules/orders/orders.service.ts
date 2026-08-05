import type {
  CreateOrderItemData,
  IOrderRepository,
} from '../../interfaces/order-repository.interface.js'
import type { IMenuRepository } from '../../interfaces/menu-repository.interface.js'
import type { Order, OrderStatus } from '../../types/order.types.js'
import { getStatusIndex } from '../../types/order.types.js'
import { NotFoundError, ValidationError } from '../../shared/errors/index.js'
import { buildPaginationMeta, parsePagination, type PaginationMeta } from '../../utils/pagination.js'
import { NoopOrderStatusScheduler, type IOrderStatusScheduler } from './orderStatus.scheduler.js'

export interface CreateOrderServiceInput {
  customerName: string
  address: string
  phone: string
  items: Array<{ menuId: string; quantity: number }>
  userId: string | null
}

export interface ListOrdersParams {
  page?: string
  limit?: string
  status?: OrderStatus
}

/** Who is asking — determines which orders `list`/`getById` may return. */
export type RequestingUser = { id: string; role: 'USER' | 'ADMIN' } | null

export interface ListOrdersResult {
  items: Order[]
  meta: PaginationMeta
}

function roundToCents(value: number): number {
  return Math.round(value * 100) / 100
}

export class OrderService {
  constructor(
    private readonly orderRepository: IOrderRepository,
    private readonly menuRepository: IMenuRepository,
    private readonly statusScheduler: IOrderStatusScheduler = new NoopOrderStatusScheduler(),
  ) {}

  async createOrder(input: CreateOrderServiceInput): Promise<Order> {
    const menuItems = await Promise.all(
      input.items.map((item) => this.menuRepository.findById(item.menuId)),
    )

    const orderItems: CreateOrderItemData[] = []
    const errors: string[] = []

    input.items.forEach((item, index) => {
      const menuItem = menuItems[index]

      if (!menuItem) {
        errors.push(`Menu item ${item.menuId} does not exist`)
        return
      }
      if (!menuItem.available) {
        errors.push(`"${menuItem.name}" is currently unavailable`)
        return
      }
      if (item.quantity <= 0) {
        errors.push(`Quantity for "${menuItem.name}" must be greater than 0`)
        return
      }

      orderItems.push({
        menuId: item.menuId,
        quantity: item.quantity,
        price: menuItem.price,
        subtotal: roundToCents(menuItem.price * item.quantity),
      })
    })

    if (errors.length > 0) {
      throw new ValidationError('One or more order items are invalid', errors)
    }

    const total = roundToCents(orderItems.reduce((sum, item) => sum + item.subtotal, 0))

    const order = await this.orderRepository.create({
      customerName: input.customerName,
      address: input.address,
      phone: input.phone,
      total,
      userId: input.userId,
      items: orderItems,
    })

    this.statusScheduler.schedule(order.id)

    return this.enrichWithMenuNames(order)
  }

  async list(requestingUser: RequestingUser, params: ListOrdersParams): Promise<ListOrdersResult> {
    const { page, limit, skip } = parsePagination(params)

    if (!requestingUser) {
      // Should be unreachable in practice — the route requires
      // `authenticate` — but the service shouldn't depend solely on
      // that for correctness. An absent requester gets nothing, not
      // everyone's orders.
      return { items: [], meta: buildPaginationMeta({ page, limit }, 0) }
    }

    // A regular user only ever sees their own orders; an admin sees
    // everything. This scoping happens here (not left to the caller)
    // so there's exactly one place that can get it wrong.
    const filters = {
      status: params.status,
      ...(requestingUser.role === 'ADMIN' ? {} : { userId: requestingUser.id }),
    }

    const [items, total] = await Promise.all([
      this.orderRepository.findMany({ ...filters, skip, limit }),
      this.orderRepository.count(filters),
    ])

    const enriched = await Promise.all(items.map((order) => this.enrichWithMenuNames(order)))
    return { items: enriched, meta: buildPaginationMeta({ page, limit }, total) }
  }

  /**
   * Order-by-id is intentionally not ownership-scoped: knowing the
   * (effectively unguessable) order id is treated as sufficient to
   * track it, the same way most delivery/e-commerce "track your
   * order" links work without requiring login. `list`, above — which
   * *enumerates* orders rather than requiring you already know an id
   * — is where real access control matters, and is scoped by role.
   */
  async getById(id: string): Promise<Order> {
    const order = await this.orderRepository.findById(id)
    if (!order) {
      throw new NotFoundError('Order not found')
    }
    return this.enrichWithMenuNames(order)
  }

  async updateStatus(id: string, status: OrderStatus): Promise<Order> {
    const existing = await this.orderRepository.findById(id)
    if (!existing) {
      throw new NotFoundError('Order not found')
    }

    if (getStatusIndex(status) < getStatusIndex(existing.status)) {
      throw new ValidationError(
        `Cannot move order status backward from "${existing.status}" to "${status}"`,
      )
    }

    const updated = await this.orderRepository.updateStatus(id, status)
    if (!updated) {
      throw new NotFoundError('Order not found')
    }
    return this.enrichWithMenuNames(updated)
  }

  async remove(id: string): Promise<void> {
    const deleted = await this.orderRepository.delete(id)
    if (!deleted) {
      throw new NotFoundError('Order not found')
    }
  }

  private async enrichWithMenuNames(order: Order): Promise<Order> {
    const uniqueMenuIds = [...new Set(order.items.map((item) => item.menuId))]
    const menuItems = await Promise.all(uniqueMenuIds.map((id) => this.menuRepository.findById(id)))
    const nameById = new Map(
      menuItems
        .filter((item): item is NonNullable<typeof item> => item !== null)
        .map((item) => [item.id, item.name]),
    )

    return {
      ...order,
      items: order.items.map((item) => ({ ...item, menuName: nameById.get(item.menuId) })),
    }
  }
}

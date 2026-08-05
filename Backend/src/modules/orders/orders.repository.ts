import type { PrismaClient, Prisma } from '../../../generated/prisma/client.js'
import type {
  CreateOrderInput,
  IOrderRepository,
  OrderListFilters,
  OrderListParams,
} from '../../interfaces/order-repository.interface.js'
import type { Order, OrderStatus } from '../../types/order.types.js'

type OrderRow = Prisma.OrderGetPayload<{ include: { items: true } }>

/**
 * NOTE: same caveat as the other Prisma-backed repositories — untestable
 * in this sandbox until `prisma generate` has been run with real
 * internet access.
 *
 * Order creation uses Prisma's nested-write form (`items: { create:
 * [...] }` inside a single `order.create` call) rather than a manual
 * `$transaction([...])` — Prisma already executes a nested write like
 * this as one atomic transaction, so this is the simpler of two
 * equivalent ways to satisfy "use database transactions for order
 * creation": the order and its items are guaranteed to be created
 * together or not at all.
 */
export class PrismaOrderRepository implements IOrderRepository {
  constructor(private readonly prisma: PrismaClient) {}

  private toDomain(row: OrderRow): Order {
    return {
      id: row.id,
      customerName: row.customerName,
      address: row.address,
      phone: row.phone,
      status: row.status as OrderStatus,
      total: row.total.toNumber(),
      userId: row.userId,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
      items: row.items.map((item) => ({
        id: item.id,
        orderId: item.orderId,
        menuId: item.menuId,
        quantity: item.quantity,
        price: item.price.toNumber(),
        subtotal: item.subtotal.toNumber(),
      })),
    }
  }

  async create(data: CreateOrderInput): Promise<Order> {
    const row = await this.prisma.order.create({
      data: {
        customerName: data.customerName,
        address: data.address,
        phone: data.phone,
        total: data.total,
        userId: data.userId,
        items: {
          create: data.items.map((item) => ({
            menuId: item.menuId,
            quantity: item.quantity,
            price: item.price,
            subtotal: item.subtotal,
          })),
        },
      },
      include: { items: true },
    })
    return this.toDomain(row)
  }

  async findMany(params: OrderListParams): Promise<Order[]> {
    const rows = await this.prisma.order.findMany({
      where: this.buildWhere(params),
      skip: params.skip,
      take: params.limit,
      orderBy: { createdAt: 'desc' },
      include: { items: true },
    })
    return rows.map((row) => this.toDomain(row))
  }

  async count(filters: OrderListFilters): Promise<number> {
    return this.prisma.order.count({ where: this.buildWhere(filters) })
  }

  async findById(id: string): Promise<Order | null> {
    const row = await this.prisma.order.findUnique({ where: { id }, include: { items: true } })
    return row ? this.toDomain(row) : null
  }

  async updateStatus(id: string, status: OrderStatus): Promise<Order | null> {
    try {
      const row = await this.prisma.order.update({
        where: { id },
        data: { status },
        include: { items: true },
      })
      return this.toDomain(row)
    } catch {
      return null
    }
  }

  async delete(id: string): Promise<boolean> {
    try {
      // order_items has ON DELETE CASCADE on order_id, so this removes
      // the items too — see prisma/migrations/.../migration.sql.
      await this.prisma.order.delete({ where: { id } })
      return true
    } catch {
      return false
    }
  }

  private buildWhere(filters: OrderListFilters) {
    return {
      ...(filters.userId !== undefined ? { userId: filters.userId } : {}),
      ...(filters.status ? { status: filters.status } : {}),
    }
  }
}

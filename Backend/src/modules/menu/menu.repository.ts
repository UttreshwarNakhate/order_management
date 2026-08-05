import type { PrismaClient } from '../../../generated/prisma/client.js'
import type {
  CreateMenuItemInput,
  IMenuRepository,
  MenuListFilters,
  MenuListParams,
  UpdateMenuItemInput,
} from '../../interfaces/menu-repository.interface.js'
import type { MenuItem } from '../../types/menu.types.js'

/**
 * NOTE: same caveat as the other Prisma-backed repositories — untestable
 * in this sandbox until `prisma generate` has been run with real
 * internet access.
 *
 * Prisma represents `Decimal` columns as `Prisma.Decimal` objects, not
 * plain numbers — converting that to `number` here (rather than
 * further up the stack) is exactly what the Repository Pattern is
 * for: nothing outside this file needs to know or care that the
 * database stores price as a fixed-point decimal.
 */
export class PrismaMenuRepository implements IMenuRepository {
  constructor(private readonly prisma: PrismaClient) {}

  private toDomain(row: {
    id: string
    name: string
    description: string
    image: string
    price: { toNumber(): number }
    category: string
    available: boolean
    createdAt: Date
    updatedAt: Date
  }): MenuItem {
    return { ...row, price: row.price.toNumber() }
  }

  async findMany(params: MenuListParams): Promise<MenuItem[]> {
    const rows = await this.prisma.menu.findMany({
      where: this.buildWhere(params),
      skip: params.skip,
      take: params.limit,
      orderBy: { createdAt: 'desc' },
    })
    return rows.map((row) => this.toDomain(row))
  }

  async count(filters: MenuListFilters): Promise<number> {
    return this.prisma.menu.count({ where: this.buildWhere(filters) })
  }

  async findById(id: string): Promise<MenuItem | null> {
    const row = await this.prisma.menu.findUnique({ where: { id } })
    return row ? this.toDomain(row) : null
  }

  async create(data: CreateMenuItemInput): Promise<MenuItem> {
    const row = await this.prisma.menu.create({ data })
    return this.toDomain(row)
  }

  async update(id: string, data: UpdateMenuItemInput): Promise<MenuItem | null> {
    try {
      const row = await this.prisma.menu.update({ where: { id }, data })
      return this.toDomain(row)
    } catch {
      return null
    }
  }

  async delete(id: string): Promise<boolean> {
    try {
      await this.prisma.menu.delete({ where: { id } })
      return true
    } catch {
      return false
    }
  }

  private buildWhere(filters: MenuListFilters) {
    return {
      ...(filters.category ? { category: filters.category } : {}),
      ...(filters.available !== undefined ? { available: filters.available } : {}),
    }
  }
}

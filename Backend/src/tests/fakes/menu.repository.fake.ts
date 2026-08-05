import { randomUUID } from 'node:crypto'
import type {
  CreateMenuItemInput,
  IMenuRepository,
  MenuListFilters,
  MenuListParams,
  UpdateMenuItemInput,
} from '../../interfaces/menu-repository.interface.js'
import type { MenuItem } from '../../types/menu.types.js'

function matchesFilters(item: MenuItem, filters: MenuListFilters): boolean {
  if (filters.category && item.category !== filters.category) return false
  if (filters.available !== undefined && item.available !== filters.available) return false
  return true
}

export class FakeMenuRepository implements IMenuRepository {
  private items = new Map<string, MenuItem>()

  async findMany(params: MenuListParams): Promise<MenuItem[]> {
    const filtered = [...this.items.values()].filter((item) => matchesFilters(item, params))
    return Promise.resolve(filtered.slice(params.skip, params.skip + params.limit))
  }

  async count(filters: MenuListFilters): Promise<number> {
    const filtered = [...this.items.values()].filter((item) => matchesFilters(item, filters))
    return Promise.resolve(filtered.length)
  }

  async findById(id: string): Promise<MenuItem | null> {
    return Promise.resolve(this.items.get(id) ?? null)
  }

  async create(data: CreateMenuItemInput): Promise<MenuItem> {
    const now = new Date()
    const item: MenuItem = {
      id: randomUUID(),
      name: data.name,
      description: data.description,
      image: data.image,
      price: data.price,
      category: data.category,
      available: data.available ?? true,
      createdAt: now,
      updatedAt: now,
    }
    this.items.set(item.id, item)
    return Promise.resolve(item)
  }

  async update(id: string, data: UpdateMenuItemInput): Promise<MenuItem | null> {
    const existing = this.items.get(id)
    if (!existing) return Promise.resolve(null)

    const updated: MenuItem = { ...existing, ...data, updatedAt: new Date() }
    this.items.set(id, updated)
    return Promise.resolve(updated)
  }

  async delete(id: string): Promise<boolean> {
    return Promise.resolve(this.items.delete(id))
  }

  /** Test-only helper. */
  seed(item: MenuItem): void {
    this.items.set(item.id, item)
  }
}

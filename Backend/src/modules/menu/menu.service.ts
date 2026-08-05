import type {
  CreateMenuItemInput,
  IMenuRepository,
  UpdateMenuItemInput,
} from '../../interfaces/menu-repository.interface.js'
import type { MenuItem } from '../../types/menu.types.js'
import { NotFoundError } from '../../shared/errors/index.js'
import { buildPaginationMeta, parsePagination, type PaginationMeta } from '../../utils/pagination.js'

export interface ListMenuParams {
  page?: string
  limit?: string
  category?: string
  available?: boolean
}

export interface ListMenuResult {
  items: MenuItem[]
  meta: PaginationMeta
}

export class MenuService {
  constructor(private readonly menuRepository: IMenuRepository) {}

  async list(params: ListMenuParams): Promise<ListMenuResult> {
    const { page, limit, skip } = parsePagination(params)
    const filters = { category: params.category, available: params.available }

    const [items, total] = await Promise.all([
      this.menuRepository.findMany({ ...filters, skip, limit }),
      this.menuRepository.count(filters),
    ])

    return { items, meta: buildPaginationMeta({ page, limit }, total) }
  }

  async getById(id: string): Promise<MenuItem> {
    const item = await this.menuRepository.findById(id)
    if (!item) {
      throw new NotFoundError('Menu item not found')
    }
    return item
  }

  async create(data: CreateMenuItemInput): Promise<MenuItem> {
    return this.menuRepository.create(data)
  }

  async update(id: string, data: UpdateMenuItemInput): Promise<MenuItem> {
    const updated = await this.menuRepository.update(id, data)
    if (!updated) {
      throw new NotFoundError('Menu item not found')
    }
    return updated
  }

  async remove(id: string): Promise<void> {
    const deleted = await this.menuRepository.delete(id)
    if (!deleted) {
      throw new NotFoundError('Menu item not found')
    }
  }
}

import type { MenuItem } from '../types/menu.types.js'

export interface MenuListFilters {
  category?: string
  available?: boolean
}

export interface MenuListParams extends MenuListFilters {
  skip: number
  limit: number
}

export interface CreateMenuItemInput {
  name: string
  description: string
  image: string
  price: number
  category: string
  available?: boolean
}

export type UpdateMenuItemInput = Partial<CreateMenuItemInput>

export interface IMenuRepository {
  findMany(params: MenuListParams): Promise<MenuItem[]>
  count(filters: MenuListFilters): Promise<number>
  findById(id: string): Promise<MenuItem | null>
  create(data: CreateMenuItemInput): Promise<MenuItem>
  update(id: string, data: UpdateMenuItemInput): Promise<MenuItem | null>
  delete(id: string): Promise<boolean>
}

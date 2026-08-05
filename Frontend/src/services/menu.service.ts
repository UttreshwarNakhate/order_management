import { apiClient } from '@/services/axios'
import { API_ROUTES } from '@/constants/api'
import type { MenuResponse } from '@/types/menu.types'

export const menuService = {
  async getMenu(): Promise<MenuResponse> {
    const { data } = await apiClient.get<MenuResponse>(API_ROUTES.MENU)
    return data
  },
}

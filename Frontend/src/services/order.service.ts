import { apiClient } from '@/services/axios'
import { API_ROUTES } from '@/constants/api'
import type { CreateOrderPayload, Order } from '@/types/order.types'

export const orderService = {
  async createOrder(payload: CreateOrderPayload): Promise<Order> {
    const { data } = await apiClient.post<Order>(API_ROUTES.ORDERS, payload)
    return data
  },

  async getOrderById(id: string): Promise<Order> {
    const { data } = await apiClient.get<Order>(API_ROUTES.orderById(id))
    return data
  },
}

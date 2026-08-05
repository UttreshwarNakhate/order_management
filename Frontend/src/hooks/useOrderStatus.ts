import { useQuery } from '@tanstack/react-query'
import { orderService } from '@/services/order.service'
import { QUERY_KEYS } from '@/constants/queryKeys'
import { ORDER_POLL_INTERVAL_MS } from '@/constants/api'
import type { Order } from '@/types/order.types'

/**
 * Polls GET /orders/:id on an interval until the order reaches a
 * terminal state. Polling stops automatically once delivered.
 *
 * To switch to push-based updates (WebSocket/SSE) later: replace the
 * `refetchInterval` below with a subscription that calls
 * `queryClient.setQueryData(QUERY_KEYS.order(id), ...)` on each pushed
 * message. No consuming component needs to change — they all read
 * through this hook.
 */
export function useOrderStatus(orderId: string) {
  return useQuery({
    queryKey: QUERY_KEYS.order(orderId),
    queryFn: () => orderService.getOrderById(orderId),
    enabled: Boolean(orderId),
    refetchInterval: (query) => {
      const order = query.state.data as Order | undefined
      if (order?.status === 'DELIVERED') return false
      return ORDER_POLL_INTERVAL_MS
    },
  })
}

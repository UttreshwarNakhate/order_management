import type { IOrderRepository } from '../../interfaces/order-repository.interface.js'
import { nextStatus } from '../../types/order.types.js'
import { logger } from '../../utils/logger.js'

export interface IOrderStatusScheduler {
  /** Begins (or continues) automatic progression for the given order. */
  schedule(orderId: string): void
}

/** Used in tests so creating an order doesn't leave a real timer running. */
export class NoopOrderStatusScheduler implements IOrderStatusScheduler {
  schedule(): void {
    // Intentionally does nothing.
  }
}

/**
 * Advances an order through ORDER_RECEIVED → PREPARING →
 * OUT_FOR_DELIVERY → DELIVERED on a timer, purely as a stand-in for a
 * real kitchen. To replace this with WebSocket/SSE-driven updates
 * later: keep this class (or a queue-based equivalent) as the source
 * of truth for *when* a transition happens, but have the `update`
 * step below also publish the new status to connected clients instead
 * of (or in addition to) just writing it to the database — nothing
 * else in the app needs to change, since every consumer already reads
 * status through `IOrderRepository`, not through this scheduler
 * directly.
 */
export class TimerOrderStatusScheduler implements IOrderStatusScheduler {
  constructor(
    private readonly orderRepository: IOrderRepository,
    private readonly stageDurationMs: number = 8000,
  ) {}

  schedule(orderId: string): void {
    this.scheduleNextStep(orderId)
  }

  private scheduleNextStep(orderId: string): void {
    setTimeout(() => {
      void this.advance(orderId)
    }, this.stageDurationMs)
  }

  private async advance(orderId: string): Promise<void> {
    const order = await this.orderRepository.findById(orderId)
    if (!order) return // order may have been deleted

    const next = nextStatus(order.status)
    if (!next) return // already terminal (DELIVERED)

    await this.orderRepository.updateStatus(orderId, next)
    logger.info('Order status advanced', { orderId, status: next })

    if (next !== 'DELIVERED') {
      this.scheduleNextStep(orderId)
    }
  }
}

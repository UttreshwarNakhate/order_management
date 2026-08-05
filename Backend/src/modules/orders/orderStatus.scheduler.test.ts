import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { TimerOrderStatusScheduler } from './orderStatus.scheduler.js'
import { FakeOrderRepository } from '../../tests/fakes/order.repository.fake.js'

const STAGE_MS = 1000

function seedOrder(repo: FakeOrderRepository) {
  const now = new Date()
  const order = {
    id: 'order_1',
    customerName: 'Jordan Lee',
    address: '123 Market Street',
    phone: '555-123-4567',
    status: 'ORDER_RECEIVED' as const,
    total: 10,
    userId: null,
    createdAt: now,
    updatedAt: now,
    items: [],
  }
  repo.seed(order)
  return order
}

describe('TimerOrderStatusScheduler', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('advances through every stage and stops at DELIVERED', async () => {
    const orderRepository = new FakeOrderRepository()
    seedOrder(orderRepository)
    const scheduler = new TimerOrderStatusScheduler(orderRepository, STAGE_MS)

    scheduler.schedule('order_1')

    await vi.advanceTimersByTimeAsync(STAGE_MS)
    expect((await orderRepository.findById('order_1'))?.status).toBe('PREPARING')

    await vi.advanceTimersByTimeAsync(STAGE_MS)
    expect((await orderRepository.findById('order_1'))?.status).toBe('OUT_FOR_DELIVERY')

    await vi.advanceTimersByTimeAsync(STAGE_MS)
    expect((await orderRepository.findById('order_1'))?.status).toBe('DELIVERED')

    // No further transitions should be scheduled once terminal.
    const pendingTimers = vi.getTimerCount()
    expect(pendingTimers).toBe(0)
  })

  it('does nothing if the order was deleted before the timer fires', async () => {
    const orderRepository = new FakeOrderRepository()
    const scheduler = new TimerOrderStatusScheduler(orderRepository, STAGE_MS)

    scheduler.schedule('never_existed')

    await expect(vi.advanceTimersByTimeAsync(STAGE_MS)).resolves.not.toThrow()
  })
})

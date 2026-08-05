import { describe, expect, it } from 'vitest'
import { orderService } from '@/services/order.service'
import type { CreateOrderPayload } from '@/types/order.types'

const VALID_PAYLOAD: CreateOrderPayload = {
  items: [{ menuItemId: 'itm_margherita', name: 'Margherita Pizza', price: 14.5, quantity: 2 }],
  delivery: { name: 'Jordan Lee', address: '123 Market Street', phone: '555-123-4567' },
}

describe('orderService.createOrder', () => {
  it('creates an order and returns it with an ORDER_RECEIVED status', async () => {
    const order = await orderService.createOrder(VALID_PAYLOAD)
    expect(order.id).toMatch(/^ord_/)
    expect(order.status).toBe('ORDER_RECEIVED')
    expect(order.subtotal).toBe(29)
    expect(order.delivery).toEqual(VALID_PAYLOAD.delivery)
  })

  it('rejects an order with no items', async () => {
    await expect(
      orderService.createOrder({ ...VALID_PAYLOAD, items: [] }),
    ).rejects.toMatchObject({ status: 422 })
  })

  it('rejects an order with incomplete delivery details', async () => {
    await expect(
      orderService.createOrder({
        ...VALID_PAYLOAD,
        delivery: { name: '', address: '', phone: '' },
      }),
    ).rejects.toMatchObject({ status: 422 })
  })
})

describe('orderService.getOrderById', () => {
  it('fetches a previously created order by id', async () => {
    const created = await orderService.createOrder(VALID_PAYLOAD)
    const fetched = await orderService.getOrderById(created.id)
    expect(fetched).toEqual(created)
  })

  it('rejects with a 404 for an unknown order id', async () => {
    await expect(orderService.getOrderById('ord_does_not_exist')).rejects.toMatchObject({
      status: 404,
    })
  })
})

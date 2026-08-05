import { beforeEach, describe, expect, it } from 'vitest'
import { OrderService } from './orders.service.js'
import { FakeOrderRepository } from '../../tests/fakes/order.repository.fake.js'
import { FakeMenuRepository } from '../../tests/fakes/menu.repository.fake.js'
import { NotFoundError, ValidationError } from '../../shared/errors/index.js'

const PIZZA_INPUT = {
  name: 'Margherita Pizza',
  description: 'Classic.',
  image: 'https://example.com/pizza.jpg',
  price: 14.5,
  category: 'Pizza',
}
const SALAD_INPUT = {
  name: 'Caesar Salad',
  description: 'Fresh.',
  image: 'https://example.com/salad.jpg',
  price: 11.0,
  category: 'Salads',
  available: false,
}

function buildService() {
  const orderRepository = new FakeOrderRepository()
  const menuRepository = new FakeMenuRepository()
  const service = new OrderService(orderRepository, menuRepository)
  return { service, orderRepository, menuRepository }
}

describe('OrderService.createOrder', () => {
  it('calculates subtotals and grand total from live menu prices', async () => {
    const { service, menuRepository } = buildService()
    const pizza = await menuRepository.create(PIZZA_INPUT)

    const order = await service.createOrder({
      customerName: 'Jordan Lee',
      address: '123 Market Street',
      phone: '555-123-4567',
      items: [{ menuId: pizza.id, quantity: 2 }],
      userId: null,
    })

    expect(order.items[0]?.subtotal).toBe(29)
    expect(order.total).toBe(29)
    expect(order.status).toBe('ORDER_RECEIVED')
  })

  it('enriches order items with the menu item name', async () => {
    const { service, menuRepository } = buildService()
    const pizza = await menuRepository.create(PIZZA_INPUT)

    const order = await service.createOrder({
      customerName: 'Jordan Lee',
      address: '123 Market Street',
      phone: '555-123-4567',
      items: [{ menuId: pizza.id, quantity: 1 }],
      userId: null,
    })

    expect(order.items[0]?.menuName).toBe(PIZZA_INPUT.name)
  })

  it('attaches the userId when provided (authenticated checkout)', async () => {
    const { service, menuRepository } = buildService()
    const pizza = await menuRepository.create(PIZZA_INPUT)

    const order = await service.createOrder({
      customerName: 'Jordan Lee',
      address: '123 Market Street',
      phone: '555-123-4567',
      items: [{ menuId: pizza.id, quantity: 1 }],
      userId: 'usr_123',
    })

    expect(order.userId).toBe('usr_123')
  })

  it('rejects an order referencing a menu item that does not exist', async () => {
    const { service } = buildService()

    await expect(
      service.createOrder({
        customerName: 'Jordan Lee',
        address: '123 Market Street',
        phone: '555-123-4567',
        items: [{ menuId: 'does-not-exist', quantity: 1 }],
        userId: null,
      }),
    ).rejects.toThrow(ValidationError)
  })

  it('rejects an order for an unavailable menu item', async () => {
    const { service, menuRepository } = buildService()
    const salad = await menuRepository.create(SALAD_INPUT)

    await expect(
      service.createOrder({
        customerName: 'Jordan Lee',
        address: '123 Market Street',
        phone: '555-123-4567',
        items: [{ menuId: salad.id, quantity: 1 }],
        userId: null,
      }),
    ).rejects.toThrow(ValidationError)
  })

  it('does not create a partial order when one item is invalid', async () => {
    const { service, menuRepository, orderRepository } = buildService()
    const pizza = await menuRepository.create(PIZZA_INPUT)

    await service
      .createOrder({
        customerName: 'Jordan Lee',
        address: '123 Market Street',
        phone: '555-123-4567',
        items: [
          { menuId: pizza.id, quantity: 1 },
          { menuId: 'does-not-exist', quantity: 1 },
        ],
        userId: null,
      })
      .catch(() => undefined)

    expect(await orderRepository.count({})).toBe(0)
  })
})

describe('OrderService.list', () => {
  let service: OrderService
  let menuRepository: FakeMenuRepository

  beforeEach(async () => {
    const built = buildService()
    service = built.service
    menuRepository = built.menuRepository

    const pizza = await menuRepository.create(PIZZA_INPUT)
    await service.createOrder({
      customerName: 'User A order',
      address: '1 A St',
      phone: '555-1111111',
      items: [{ menuId: pizza.id, quantity: 1 }],
      userId: 'usr_a',
    })
    await service.createOrder({
      customerName: 'User B order',
      address: '2 B St',
      phone: '555-2222222',
      items: [{ menuId: pizza.id, quantity: 1 }],
      userId: 'usr_b',
    })
  })

  it('scopes results to only the requesting user for a USER role', async () => {
    const result = await service.list({ id: 'usr_a', role: 'USER' }, {})
    expect(result.items).toHaveLength(1)
    expect(result.items[0]?.userId).toBe('usr_a')
  })

  it('returns every order for an ADMIN role', async () => {
    const result = await service.list({ id: 'usr_a', role: 'ADMIN' }, {})
    expect(result.items).toHaveLength(2)
  })

  it('returns nothing for an unauthenticated requester', async () => {
    const result = await service.list(null, {})
    expect(result.items).toHaveLength(0)
  })
})

describe('OrderService.getById', () => {
  it('returns any order regardless of who is asking (id is the capability)', async () => {
    const { service, menuRepository } = buildService()
    const pizza = await menuRepository.create(PIZZA_INPUT)
    const created = await service.createOrder({
      customerName: 'Jordan Lee',
      address: '123 Market Street',
      phone: '555-123-4567',
      items: [{ menuId: pizza.id, quantity: 1 }],
      userId: 'usr_a',
    })

    const found = await service.getById(created.id)
    expect(found.id).toBe(created.id)
  })

  it('throws NotFoundError for an unknown id', async () => {
    const { service } = buildService()
    await expect(service.getById('does-not-exist')).rejects.toThrow(NotFoundError)
  })
})

describe('OrderService.updateStatus', () => {
  async function createTestOrder(service: OrderService, menuRepository: FakeMenuRepository) {
    const pizza = await menuRepository.create(PIZZA_INPUT)
    return service.createOrder({
      customerName: 'Jordan Lee',
      address: '123 Market Street',
      phone: '555-123-4567',
      items: [{ menuId: pizza.id, quantity: 1 }],
      userId: null,
    })
  }

  it('advances the status forward', async () => {
    const { service, menuRepository } = buildService()
    const order = await createTestOrder(service, menuRepository)

    const updated = await service.updateStatus(order.id, 'PREPARING')
    expect(updated.status).toBe('PREPARING')
  })

  it('allows jumping multiple stages forward', async () => {
    const { service, menuRepository } = buildService()
    const order = await createTestOrder(service, menuRepository)

    const updated = await service.updateStatus(order.id, 'DELIVERED')
    expect(updated.status).toBe('DELIVERED')
  })

  it('rejects moving the status backward', async () => {
    const { service, menuRepository } = buildService()
    const order = await createTestOrder(service, menuRepository)
    await service.updateStatus(order.id, 'OUT_FOR_DELIVERY')

    await expect(service.updateStatus(order.id, 'PREPARING')).rejects.toThrow(ValidationError)
  })

  it('throws NotFoundError for an unknown order', async () => {
    const { service } = buildService()
    await expect(service.updateStatus('does-not-exist', 'PREPARING')).rejects.toThrow(
      NotFoundError,
    )
  })
})

describe('OrderService.remove', () => {
  it('deletes an existing order', async () => {
    const { service, menuRepository } = buildService()
    const pizza = await menuRepository.create(PIZZA_INPUT)
    const order = await service.createOrder({
      customerName: 'Jordan Lee',
      address: '123 Market Street',
      phone: '555-123-4567',
      items: [{ menuId: pizza.id, quantity: 1 }],
      userId: null,
    })

    await service.remove(order.id)
    await expect(service.getById(order.id)).rejects.toThrow(NotFoundError)
  })

  it('throws NotFoundError when the order does not exist', async () => {
    const { service } = buildService()
    await expect(service.remove('does-not-exist')).rejects.toThrow(NotFoundError)
  })
})

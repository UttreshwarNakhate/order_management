import { beforeEach, describe, expect, it } from 'vitest'
import { MenuService } from './menu.service.js'
import { FakeMenuRepository } from '../../tests/fakes/menu.repository.fake.js'
import { NotFoundError } from '../../shared/errors/index.js'

const PIZZA = {
  name: 'Margherita Pizza',
  description: 'Classic.',
  image: 'https://example.com/pizza.jpg',
  price: 14.5,
  category: 'Pizza',
}
const SALAD = {
  name: 'Caesar Salad',
  description: 'Fresh.',
  image: 'https://example.com/salad.jpg',
  price: 11.0,
  category: 'Salads',
  available: false,
}

function buildService() {
  const menuRepository = new FakeMenuRepository()
  return { service: new MenuService(menuRepository), menuRepository }
}

describe('MenuService.list', () => {
  it('returns all items with pagination metadata', async () => {
    const { service } = buildService()
    await service.create(PIZZA)
    await service.create(SALAD)

    const result = await service.list({})

    expect(result.items).toHaveLength(2)
    expect(result.meta).toMatchObject({ page: 1, limit: 20, total: 2, totalPages: 1 })
  })

  it('filters by category', async () => {
    const { service } = buildService()
    await service.create(PIZZA)
    await service.create(SALAD)

    const result = await service.list({ category: 'Pizza' })

    expect(result.items).toHaveLength(1)
    expect(result.items[0]?.category).toBe('Pizza')
  })

  it('filters by availability', async () => {
    const { service } = buildService()
    await service.create(PIZZA)
    await service.create(SALAD)

    const result = await service.list({ available: false })

    expect(result.items).toHaveLength(1)
    expect(result.items[0]?.name).toBe('Caesar Salad')
  })

  it('paginates results', async () => {
    const { service } = buildService()
    for (let i = 0; i < 5; i++) {
      await service.create({ ...PIZZA, name: `Pizza ${i}` })
    }

    const result = await service.list({ page: '2', limit: '2' })

    expect(result.items).toHaveLength(2)
    expect(result.meta).toMatchObject({ page: 2, limit: 2, total: 5, totalPages: 3 })
  })
})

describe('MenuService.getById', () => {
  it('returns the item when it exists', async () => {
    const { service } = buildService()
    const created = await service.create(PIZZA)

    const found = await service.getById(created.id)
    expect(found.name).toBe(PIZZA.name)
  })

  it('throws NotFoundError for an unknown id', async () => {
    const { service } = buildService()
    await expect(service.getById('does-not-exist')).rejects.toThrow(NotFoundError)
  })
})

describe('MenuService.create', () => {
  it('defaults available to true', async () => {
    const { service } = buildService()
    const created = await service.create(PIZZA)
    expect(created.available).toBe(true)
  })
})

describe('MenuService.update', () => {
  let itemId: string
  let service: MenuService

  beforeEach(async () => {
    const built = buildService()
    service = built.service
    const created = await service.create(PIZZA)
    itemId = created.id
  })

  it('updates only the provided fields', async () => {
    const updated = await service.update(itemId, { price: 16.0 })
    expect(updated.price).toBe(16.0)
    expect(updated.name).toBe(PIZZA.name)
  })

  it('throws NotFoundError for an unknown id', async () => {
    await expect(service.update('does-not-exist', { price: 1 })).rejects.toThrow(NotFoundError)
  })
})

describe('MenuService.remove', () => {
  it('deletes an existing item', async () => {
    const { service } = buildService()
    const created = await service.create(PIZZA)

    await service.remove(created.id)
    await expect(service.getById(created.id)).rejects.toThrow(NotFoundError)
  })

  it('throws NotFoundError when the item does not exist', async () => {
    const { service } = buildService()
    await expect(service.remove('does-not-exist')).rejects.toThrow(NotFoundError)
  })
})

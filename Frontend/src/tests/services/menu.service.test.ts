import { describe, expect, it } from 'vitest'
import { http, HttpResponse } from 'msw'
import { server } from '@/mocks/server'
import { API_BASE_URL, API_ROUTES } from '@/constants/api'
import { menuService } from '@/services/menu.service'

const menuUrl = `${API_BASE_URL}${API_ROUTES.MENU}`

describe('menuService.getMenu', () => {
  it('returns the menu list from GET /menu', async () => {
    const menu = await menuService.getMenu()
    expect(menu.length).toBeGreaterThan(0)
    expect(menu[0]).toHaveProperty('name')
    expect(menu[0]).toHaveProperty('price')
  })

  it('propagates a normalized error when the request fails', async () => {
    server.use(
      http.get(menuUrl, () => HttpResponse.json({ message: 'Server exploded' }, { status: 500 })),
    )

    await expect(menuService.getMenu()).rejects.toMatchObject({
      status: 500,
      message: 'Server exploded',
    })
  })
})

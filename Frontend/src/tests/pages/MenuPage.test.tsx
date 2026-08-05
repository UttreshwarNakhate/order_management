import { describe, expect, it } from 'vitest'
import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { server } from '@/mocks/server'
import { API_BASE_URL, API_ROUTES } from '@/constants/api'
import { renderWithProviders } from '@/tests/test-utils'
import MenuPage from '@/pages/MenuPage'

const menuUrl = `${API_BASE_URL}${API_ROUTES.MENU}`

describe('MenuPage', () => {
  it('shows the page heading immediately, before menu items resolve', () => {
    renderWithProviders(<MenuPage />)
    expect(screen.getByText("Today's Menu")).toBeInTheDocument()
    expect(screen.queryByText('Margherita Pizza')).not.toBeInTheDocument()
  })

  it('renders menu items once the request resolves', async () => {
    renderWithProviders(<MenuPage />)
    expect(await screen.findByText('Margherita Pizza')).toBeInTheDocument()
    expect(screen.getByText('Pepperoni Pizza')).toBeInTheDocument()
  })

  it('shows an empty state when the menu has no items', async () => {
    server.use(http.get(menuUrl, () => HttpResponse.json([])))
    renderWithProviders(<MenuPage />)
    expect(await screen.findByText('The menu is empty right now')).toBeInTheDocument()
  })

  it('shows an error state when the request fails, with a working retry', async () => {
    let callCount = 0
    server.use(
      http.get(menuUrl, () => {
        callCount += 1
        if (callCount === 1) {
          return HttpResponse.json({ message: 'boom' }, { status: 500 })
        }
        return HttpResponse.json([])
      }),
    )

    renderWithProviders(<MenuPage />)
    expect(await screen.findByText("We couldn't load the menu")).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: /try again/i }))

    await waitFor(() => {
      expect(screen.getByText('The menu is empty right now')).toBeInTheDocument()
    })
  })
})

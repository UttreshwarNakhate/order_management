import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import { OrderTimeline } from '@/components/order/OrderTimeline'

describe('OrderTimeline', () => {
  it('renders all four status labels', () => {
    render(<OrderTimeline currentStatus="ORDER_RECEIVED" />)
    expect(screen.getByText('Order Received')).toBeInTheDocument()
    expect(screen.getByText('Preparing')).toBeInTheDocument()
    expect(screen.getByText('Out for Delivery')).toBeInTheDocument()
    expect(screen.getByText('Delivered')).toBeInTheDocument()
  })

  it('marks only the current stage as in progress', () => {
    render(<OrderTimeline currentStatus="PREPARING" />)
    expect(screen.getAllByText('In progress…')).toHaveLength(1)
  })

  it('shows no "in progress" marker once delivered', () => {
    render(<OrderTimeline currentStatus="DELIVERED" />)
    expect(screen.queryByText('In progress…')).not.toBeInTheDocument()
  })
})

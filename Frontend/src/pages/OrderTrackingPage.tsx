import { useEffect } from 'react'
import { useLocation, useParams, Link } from 'react-router-dom'
import { CheckCircle2, ArrowLeft } from 'lucide-react'
import { PageHeader } from '@/components/common/PageHeader'
import { ErrorState } from '@/components/common/ErrorState'
import { Skeleton } from '@/components/ui/skeleton'
import { Button } from '@/components/ui/button'
import { OrderTicket } from '@/components/order/OrderTicket'
import { useOrderStatus } from '@/hooks/useOrderStatus'
import { useCart } from '@/hooks/useCart'
import { APP_ROUTES } from '@/constants/routes'
import { UI_MESSAGES } from '@/constants/messages'

export default function OrderTrackingPage() {
  const { id } = useParams<{ id: string }>()
  const location = useLocation()
  const justPlaced = Boolean((location.state as { justPlaced?: boolean } | null)?.justPlaced)
  const { clearCart } = useCart()

  const { data: order, isLoading, isError, refetch } = useOrderStatus(id ?? '')

  // The cart is cleared here — once we've actually landed on the
  // tracking page for a just-placed order — rather than inside the
  // checkout mutation. See useCheckout.ts for why: clearing it earlier
  // raced with Checkout's own empty-cart redirect guard.
  useEffect(() => {
    if (justPlaced) clearCart()
  }, [justPlaced, clearCart])

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Order Tracking"
        description="We'll walk this through the kitchen, live."
      />

      {justPlaced && order && (
        <div className="flex items-center gap-3 rounded-md border border-(--color-herb) bg-(--color-herb)/10 px-4 py-3 text-(--color-herb-dark)">
          <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
          <p className="text-sm font-semibold">{UI_MESSAGES.ORDER_SUCCESS_TITLE}</p>
        </div>
      )}

      {isLoading && (
        <div className="mx-auto flex w-full max-w-md flex-col gap-3">
          <Skeleton className="h-6 w-1/3" />
          <Skeleton className="h-64 w-full" />
        </div>
      )}

      {isError && !isLoading && (
        <ErrorState
          title={UI_MESSAGES.ORDER_TRACKING_ERROR}
          hint="Double-check the link, or head back to the menu to place a new order."
          onRetry={() => refetch()}
        />
      )}

      {!isLoading && !isError && !order && (
        <ErrorState
          title={UI_MESSAGES.ORDER_TRACKING_ERROR}
          hint="We couldn't find an order with that ID."
        />
      )}

      {order && <OrderTicket order={order} />}

      <div className="flex justify-center">
        <Button variant="ghost" asChild>
          <Link to={APP_ROUTES.MENU}>
            <ArrowLeft className="h-4 w-4" /> Back to menu
          </Link>
        </Button>
      </div>
    </div>
  )
}

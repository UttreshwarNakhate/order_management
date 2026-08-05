import { UtensilsCrossed } from 'lucide-react'
import { PageHeader } from '@/components/common/PageHeader'
import { EmptyState } from '@/components/common/EmptyState'
import { ErrorState } from '@/components/common/ErrorState'
import { Skeleton } from '@/components/ui/skeleton'
import { MenuCard } from '@/components/menu/MenuCard'
import { useMenu } from '@/hooks/useMenu'
import { UI_MESSAGES } from '@/constants/messages'

function MenuSkeletonGrid() {
  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="flex flex-col gap-3">
          <Skeleton className="aspect-[4/3] w-full" />
          <Skeleton className="h-5 w-2/3" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-10 w-full" />
        </div>
      ))}
    </div>
  )
}

export default function MenuPage() {
  const { data: menu, isLoading, isError, refetch } = useMenu()

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Today's Menu"
        description="Fresh off the line — pick what sounds good and we'll fire it up."
      />

      {isLoading && <MenuSkeletonGrid />}

      {isError && (
        <ErrorState
          title={UI_MESSAGES.MENU_ERROR}
          hint={UI_MESSAGES.MENU_ERROR_HINT}
          onRetry={() => refetch()}
        />
      )}

      {!isLoading && !isError && menu && menu.length === 0 && (
        <EmptyState
          icon={<UtensilsCrossed className="h-8 w-8" />}
          title={UI_MESSAGES.MENU_EMPTY}
          hint={UI_MESSAGES.MENU_EMPTY_HINT}
        />
      )}

      {!isLoading && !isError && menu && menu.length > 0 && (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {menu.map((item) => (
            <MenuCard key={item.id} item={item} />
          ))}
        </div>
      )}
    </div>
  )
}

import { AppShell } from '@/components/layout/app-shell'
import { ProductCategoriesSkeleton } from '@/components/skeletons/product-categories-skeleton'

export default function ProductCategoriesLoading() {
  return (
    <AppShell>
      <ProductCategoriesSkeleton />
    </AppShell>
  )
}

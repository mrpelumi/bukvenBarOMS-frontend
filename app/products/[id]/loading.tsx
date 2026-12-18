import { AppShell } from '@/components/layout/app-shell'
import { ProductDetailSkeleton } from '@/components/skeletons/product-detail-skeleton'

export default function ProductDetailLoading() {
  return (
    <AppShell>
      <ProductDetailSkeleton />
    </AppShell>
  )
}

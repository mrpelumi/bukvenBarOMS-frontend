import { AppShell } from '@/components/layout/app-shell'
import { ProductFormSkeleton } from '@/components/skeletons/product-form-skeleton'

export default function UpdateProductLoading() {
  return (
    <AppShell>
      <ProductFormSkeleton mode="edit" />
    </AppShell>
  )
}

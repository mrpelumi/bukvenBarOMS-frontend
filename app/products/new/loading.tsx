import { AppShell } from '@/components/layout/app-shell'
import { ProductFormSkeleton } from '@/components/skeletons/product-form-skeleton'

export default function NewProductLoading() {
  return (
    <AppShell>
      <ProductFormSkeleton mode="create" />
    </AppShell>
  )
}

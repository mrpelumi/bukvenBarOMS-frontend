import { AppShell } from '@/components/layout/app-shell'
import { ProductDetailView } from '@/components/views/product-detail-view'

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params

  return (
    <AppShell>
      <ProductDetailView sku={decodeURIComponent(id)} />
    </AppShell>
  )
}

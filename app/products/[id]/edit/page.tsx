import { AppShell } from '@/components/layout/app-shell'
import { UpdateProductView } from '@/components/views/update-product-view'

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params

  return (
    <AppShell>
      <UpdateProductView sku={decodeURIComponent(id)} />
    </AppShell>
  )
}

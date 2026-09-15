import { AppShell } from '@/components/layout/app-shell'
import { SalesBatchDetailView } from '@/components/views/sales-batch-detail-view'

export default async function Page({ params }: { params: Promise<{ batchNumber: string }> }) {
  const { batchNumber } = await params

  return (
    <AppShell>
      <SalesBatchDetailView batchNumber={decodeURIComponent(batchNumber)} />
    </AppShell>
  )
}

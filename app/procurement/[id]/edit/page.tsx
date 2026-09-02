import { AppShell } from '@/components/layout/app-shell'
import { CreatePurchaseView } from '@/components/views/create-purchase-view'

export default async function EditProcurementPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params

  return (
    <AppShell>
      <CreatePurchaseView mode="edit" purchaseId={id} />
    </AppShell>
  )
}

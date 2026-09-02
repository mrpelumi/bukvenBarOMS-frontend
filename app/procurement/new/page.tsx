import { AppShell } from '@/components/layout/app-shell'
import { CreatePurchaseView } from '@/components/views/create-purchase-view'

export default function NewProcurementPage() {
  return (
    <AppShell>
      <CreatePurchaseView />
    </AppShell>
  )
}

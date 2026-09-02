import { AppShell } from '@/components/layout/app-shell'
import { InventoryView } from '@/components/views/inventory-view'

export default function Page() {
  return (
    <AppShell>
      <InventoryView />
    </AppShell>
  )
}

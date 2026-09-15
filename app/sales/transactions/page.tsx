import { Suspense } from 'react'
import { AppShell } from '@/components/layout/app-shell'
import { SalesTransactionsView } from '@/components/views/sales-transactions-view'

export default function Page() {
  return (
    <AppShell>
      <Suspense>
        <SalesTransactionsView />
      </Suspense>
    </AppShell>
  )
}

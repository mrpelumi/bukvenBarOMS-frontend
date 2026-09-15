import { AppShell } from '@/components/layout/app-shell'
import { ExpenseDetailView } from '@/components/views/expense-detail-view'

export default async function Page({
  params,
}: {
  params: Promise<{ expenseNumber: string }>
}) {
  const { expenseNumber } = await params

  return (
    <AppShell>
      <ExpenseDetailView expenseNumber={decodeURIComponent(expenseNumber)} />
    </AppShell>
  )
}

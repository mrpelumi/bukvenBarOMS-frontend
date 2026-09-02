import { AppShell } from '@/components/layout/app-shell'
import { ExpensesView } from '@/components/views/expenses-view'

export default function Page() {
  return (
    <AppShell>
      <ExpensesView />
    </AppShell>
  )
}

import { AppShell } from '@/components/layout/app-shell'
import { CreateExpenseView } from '@/components/views/create-expense-view'

export default function Page() {
  return (
    <AppShell>
      <CreateExpenseView />
    </AppShell>
  )
}

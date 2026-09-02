'use client'

import { useState } from 'react'
import { CheckCircle2, FileText, Plus, ReceiptText, Search, WalletCards } from 'lucide-react'
import { PageHeader } from '@/components/ui/page-header'
import { Panel } from '@/components/ui/panel'
import { StatCard } from '@/components/ui/stat-card'
import { StatusBadge } from '@/components/ui/status-badge'
import { ActionButton } from '@/components/ui/action-button'
import { expenseRecords } from '@/lib/data'

export function ExpensesView() {
  const [query, setQuery] = useState('')
  const filtered = expenseRecords.filter((expense) =>
    `${expense.id} ${expense.category} ${expense.description} ${expense.location} ${expense.status}`.toLowerCase().includes(query.toLowerCase())
  )

  return (
    <>
      <PageHeader
        eyebrow="Finance Control"
        title="Expenses"
        description="Record operational expenses, manage approvals, and trace payments by method and location."
        action={<ActionButton href="/expenses/new"><Plus /> New Expense</ActionButton>}
      />
      <div className="stats-grid">
        <StatCard title="Expenses This Month" value="₦3.12M" detail="Tracked against approved budget" tone="red" icon={ReceiptText} />
        <StatCard title="Pending Approval" value="₦472K" detail="2 submitted records" tone="amber" icon={FileText} />
        <StatCard title="Paid Expenses" value="₦2.48M" detail="Payment methods reconciled" tone="green" icon={CheckCircle2} />
        <StatCard title="Cash Expenses" value="₦315K" detail="Included in shift cash review" tone="blue" icon={WalletCards} />
      </div>
      <Panel
        title="Expense Register"
        countLabel={`${filtered.length} RECORDS`}
        actions={
          <label className="table-search">
            <Search />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search expenses..." />
          </label>
        }
      >
        <div className="table-head expense-head">
          <span>EXPENSE ID</span>
          <span>CATEGORY</span>
          <span>DESCRIPTION</span>
          <span>LOCATION</span>
          <span>METHOD</span>
          <span>AMOUNT</span>
          <span>STATUS</span>
        </div>
        {filtered.map((expense) => (
          <div className="expense-row" key={expense.id}>
            <span className="amber-text">{expense.id}</span>
            <strong>{expense.category}</strong>
            <span>{expense.description}</span>
            <span>{expense.location}</span>
            <span>{expense.method}</span>
            <strong>{expense.amount}</strong>
            <StatusBadge>{expense.status}</StatusBadge>
          </div>
        ))}
        <div className="table-footer">
          Showing {filtered.length ? 1 : 0}-{filtered.length} of 42 expense records
          <span><button disabled>Prev</button><button>Next</button></span>
        </div>
      </Panel>
    </>
  )
}

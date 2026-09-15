'use client'

import Link from 'next/link'
import { useState } from 'react'
import { CheckCircle2, FileText, Plus, ReceiptText, Search, WalletCards } from 'lucide-react'
import { PageHeader } from '@/components/ui/page-header'
import { Panel } from '@/components/ui/panel'
import { StatCard } from '@/components/ui/stat-card'
import { StatusBadge } from '@/components/ui/status-badge'
import { ActionButton } from '@/components/ui/action-button'
import { expenseStatusOptions, type ExpenseResponse } from '@/lib/api/expenses'
import { useExpenseKpisQuery, useExpensesQuery } from '@/lib/query/expenses'

const defaultExpenseKpis = {
  expensesThisMonth: 0,
  pendingApproval: 0,
  pendingApprovalCount: 0,
  paidExpenses: 0,
  cashExpenses: 0,
}

function money(value: number) {
  return `₦${value.toLocaleString()}`
}

function formatDate(value: string) {
  const parsed = new Date(value)

  if (Number.isNaN(parsed.getTime())) {
    return value || 'Not recorded'
  }

  return new Intl.DateTimeFormat('en-NG', {
    dateStyle: 'medium',
  }).format(parsed)
}

function statusLabel(value: string) {
  return expenseStatusOptions.find((status) => status.value === value)?.label ?? value
}

function searchableExpense(expense: ExpenseResponse) {
  return [
    expense.id,
    expense.expenseNumber,
    expense.category,
    expense.description,
    expense.requester,
    expense.expenseDate,
    expense.status,
  ].join(' ')
}

export function ExpensesView() {
  const [page, setPage] = useState(0)
  const expensesQuery = useExpensesQuery(page)
  const expenseKpisQuery = useExpenseKpisQuery()
  const [query, setQuery] = useState('')
  const expensesPage = expensesQuery.data
  const expenses = expensesPage?.content ?? []
  const expenseKpis = expenseKpisQuery.data ?? defaultExpenseKpis
  const filtered = expenses.filter((expense) =>
    searchableExpense(expense).toLowerCase().includes(query.toLowerCase())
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
        <StatCard title="Expenses This Month" value={money(expenseKpis.expensesThisMonth)} detail="Tracked against approved budget" tone="red" icon={ReceiptText} />
        <StatCard title="Pending Approval" value={money(expenseKpis.pendingApproval)} detail={`${expenseKpis.pendingApprovalCount.toLocaleString()} submitted records`} tone="amber" icon={FileText} />
        <StatCard title="Paid Expenses" value={money(expenseKpis.paidExpenses)} detail="Payment methods reconciled" tone="green" icon={CheckCircle2} />
        <StatCard title="Cash Expenses" value={money(expenseKpis.cashExpenses)} detail="Included in shift cash review" tone="blue" icon={WalletCards} />
      </div>
      <Panel
        title="Expense Register"
        countLabel={`${filtered.length} RECORDS`}
        actions={
          <label className="table-search">
            <Search />
            <input value={query} onChange={(e) => { setQuery(e.target.value); setPage(0) }} placeholder="Search expenses..." />
          </label>
        }
      >
        <div className="table-head expense-head">
          <span>EXPENSE NO.</span>
          <span>CATEGORY</span>
          <span>REQUESTER</span>
          <span>DATE</span>
          <span>AMOUNT</span>
          <span>STATUS</span>
        </div>
        {expensesQuery.isLoading && (
          <div className="table-empty">Loading expenses...</div>
        )}
        {expensesQuery.isError && (
          <div className="table-empty">Expenses could not be loaded. Please check the backend service and try again.</div>
        )}
        {!expensesQuery.isLoading && !expensesQuery.isError && filtered.length === 0 && (
          <div className="table-empty">No expenses match the current search.</div>
        )}
        {filtered.map((expense) => (
          <div className="expense-row" key={expense.expenseNumber}>
            <Link className="table-record-link" href={`/expenses/${encodeURIComponent(expense.expenseNumber)}`}>
              {expense.expenseNumber}
            </Link>
            <strong>{expense.category}</strong>
            <span>{expense.requester}</span>
            <span>{formatDate(expense.expenseDate)}</span>
            <strong>{money(expense.amount)}</strong>
            <StatusBadge>{statusLabel(expense.status)}</StatusBadge>
          </div>
        ))}
        <div className="table-footer">
          Showing {expensesPage && filtered.length ? expensesPage.page * expensesPage.size + 1 : 0}-{expensesPage ? expensesPage.page * expensesPage.size + filtered.length : 0} of {expensesPage?.totalElements ?? 0} expense records
          <span>
            <button disabled={!expensesPage || expensesPage.first} onClick={() => setPage(Math.max(0, page - 1))}>Prev</button>
            <button disabled={!expensesPage || expensesPage.last} onClick={() => setPage(page + 1)}>Next</button>
          </span>
        </div>
      </Panel>
    </>
  )
}

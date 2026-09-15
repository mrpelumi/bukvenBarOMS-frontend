'use client'

import Link from 'next/link'
import { useState } from 'react'
import { ArrowLeft, Ban, CalendarDays, Check, CreditCard, ReceiptText, X } from 'lucide-react'
import { PageHeader } from '@/components/ui/page-header'
import { Panel } from '@/components/ui/panel'
import { StatusBadge } from '@/components/ui/status-badge'
import { expenseStatusOptions, type ExpenseStatus } from '@/lib/api/expenses'
import { useExpenseQuery, useUpdateExpenseStatusMutation } from '@/lib/query/expenses'

type PendingStatusAction = Extract<ExpenseStatus, 'APPROVED' | 'REJECTED' | 'PAID' | 'CANCELLED'>

const actionCopy: Record<PendingStatusAction, { title: string; description: string; button: string }> = {
  APPROVED: {
    title: 'Approve expense?',
    description: 'This moves the expense out of draft and makes it ready for payment or cancellation.',
    button: 'Approve',
  },
  REJECTED: {
    title: 'Reject expense?',
    description: 'This records the expense as reviewed and rejected before final closure.',
    button: 'Reject',
  },
  PAID: {
    title: 'Mark expense as paid?',
    description: 'This confirms the expense has been paid and closes the expense workflow.',
    button: 'Mark Paid',
  },
  CANCELLED: {
    title: 'Cancel expense?',
    description: 'This cancels the expense and closes the expense workflow.',
    button: 'Cancel Expense',
  },
}

function money(value: number) {
  return `₦${value.toLocaleString()}`
}

function formatDate(value?: string) {
  if (!value) {
    return 'Not recorded'
  }

  const parsed = new Date(value)

  if (Number.isNaN(parsed.getTime())) {
    return value
  }

  return new Intl.DateTimeFormat('en-NG', {
    dateStyle: 'medium',
  }).format(parsed)
}

function formatDateTime(value?: string) {
  if (!value) {
    return 'Not recorded'
  }

  const parsed = new Date(value)

  if (Number.isNaN(parsed.getTime())) {
    return value
  }

  return new Intl.DateTimeFormat('en-NG', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(parsed)
}

function statusLabel(value: string) {
  return expenseStatusOptions.find((status) => status.value === value)?.label ?? value
}

function nextActions(status: string): PendingStatusAction[] {
  if (status === 'DRAFT') {
    return ['APPROVED', 'REJECTED']
  }

  if (status === 'APPROVED' || status === 'REJECTED') {
    return ['PAID', 'CANCELLED']
  }

  return []
}

export function ExpenseDetailView({ expenseNumber }: { expenseNumber: string }) {
  const expenseQuery = useExpenseQuery(expenseNumber)
  const updateStatusMutation = useUpdateExpenseStatusMutation()
  const [pendingStatus, setPendingStatus] = useState<PendingStatusAction | null>(null)
  const expense = expenseQuery.data
  const actions = expense ? nextActions(expense.status) : []
  const pendingCopy = pendingStatus ? actionCopy[pendingStatus] : null

  function confirmStatusUpdate() {
    if (!expense || !pendingStatus) {
      return
    }

    updateStatusMutation.mutate(
      { expenseNumber: expense.expenseNumber, status: pendingStatus },
      {
        onSuccess: () => setPendingStatus(null),
      },
    )
  }

  return (
    <>
      <Link className="icon-button page-back-button" href="/expenses" aria-label="Back to expenses">
        <ArrowLeft />
      </Link>
      <PageHeader
        eyebrow="Finance Control"
        title={expense?.expenseNumber ?? 'Expense Details'}
        description="Review expense details and move the request through approval and closure."
        action={expense ? <StatusBadge>{statusLabel(expense.status)}</StatusBadge> : null}
      />
      {expenseQuery.isLoading && (
        <div className="table-empty">Loading expense details...</div>
      )}
      {expenseQuery.isError && (
        <div className="table-empty">Expense details could not be loaded. Please check the expense number and try again.</div>
      )}
      {expenseQuery.isSuccess && expense && (
        <div className="expense-detail-layout">
          <div className="expense-detail-main">
            <Panel title="Expense Information" icon={ReceiptText}>
              <div className="detail-card">
                <div className="detail-fields">
                  <div className="read-only-field">
                    <span>Category</span>
                    <strong>{expense.category}</strong>
                  </div>
                  <div className="read-only-field">
                    <span>Requester</span>
                    <strong>{expense.requester}</strong>
                  </div>
                  <div className="read-only-field">
                    <span>Expense Date</span>
                    <strong>{formatDate(expense.expenseDate)}</strong>
                  </div>
                  <div className="read-only-field">
                    <span>Amount</span>
                    <strong className="amber-text">{money(expense.amount)}</strong>
                  </div>
                  <div className="read-only-field wide">
                    <span>Description</span>
                    <p>{expense.description}</p>
                  </div>
                </div>
              </div>
            </Panel>
            <Panel title="Approval Stage" icon={Check} countLabel={`${statusLabel(expense.status).toUpperCase()} STATUS`}>
              <div className="expense-stage-actions">
                {actions.length === 0 && (
                  <p>This expense is {statusLabel(expense.status).toLowerCase()} and has no further actions.</p>
                )}
                {actions.map((status) => (
                  <button
                    className={`action-button expense-action-${status.toLowerCase()}`}
                    key={status}
                    onClick={() => setPendingStatus(status)}
                    type="button"
                  >
                    {status === 'APPROVED' && <Check />}
                    {status === 'REJECTED' && <X />}
                    {status === 'PAID' && <CreditCard />}
                    {status === 'CANCELLED' && <Ban />}
                    {actionCopy[status].button}
                  </button>
                ))}
              </div>
            </Panel>
          </div>
          <aside className="expense-detail-side">
            <Panel title="Timeline" icon={CalendarDays}>
              <div className="pricing-card expense-timeline-card">
                <small>CREATED AT</small>
                <strong>{formatDateTime(expense.createdAt)}</strong>
                <small>UPDATED AT</small>
                <strong>{formatDateTime(expense.updatedAt)}</strong>
              </div>
            </Panel>
            <Panel title="Current Status" icon={ReceiptText}>
              <div className="pricing-card">
                <StatusBadge>{statusLabel(expense.status)}</StatusBadge>
                <small>EXPENSE TOTAL</small>
                <strong className="amber-text">{money(expense.amount)}</strong>
              </div>
            </Panel>
          </aside>
        </div>
      )}
      {pendingStatus && pendingCopy && (
        <div className="modal-backdrop" role="presentation">
          <div className="success-modal" role="dialog" aria-modal="true" aria-labelledby="expense-action-title">
            <div className="success-icon"><Check /></div>
            <h2 id="expense-action-title">{pendingCopy.title}</h2>
            <p>{pendingCopy.description}</p>
            {updateStatusMutation.isError && (
              <p className="modal-error">The expense status could not be updated. Please try again.</p>
            )}
            <div className="modal-actions">
              <button
                className="cancel"
                disabled={updateStatusMutation.isPending}
                onClick={() => {
                  updateStatusMutation.reset()
                  setPendingStatus(null)
                }}
                type="button"
              >
                Keep Current Status
              </button>
              <button
                className="action-button"
                disabled={updateStatusMutation.isPending}
                onClick={confirmStatusUpdate}
                type="button"
              >
                {updateStatusMutation.isPending ? 'Updating...' : pendingCopy.button}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

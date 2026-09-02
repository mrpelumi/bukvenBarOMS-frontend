'use client'

import Link from 'next/link'
import { useState } from 'react'
import { ArrowLeft, Check, ReceiptText } from 'lucide-react'
import { PageHeader } from '@/components/ui/page-header'
import { Panel } from '@/components/ui/panel'
import { StatusBadge } from '@/components/ui/status-badge'

const categories = ['Operations', 'Utilities', 'Repairs', 'Marketing', 'Staff Welfare', 'Logistics']

function parseAmount(value: string) {
  return Number(value.replace(/[^\d]/g, '')) || 0
}

export function CreateExpenseView() {
  const [category, setCategory] = useState('Operations')
  const [description, setDescription] = useState('Ice blocks and bar consumables')
  const [amount, setAmount] = useState('92500')
  const [expenseDate, setExpenseDate] = useState('2026-08-30')
  const [requester, setRequester] = useState('Bar Manager')
  const [notes, setNotes] = useState('')
  const [saved, setSaved] = useState(false)
  const numericAmount = parseAmount(amount)

  return (
    <>
      <Link className="icon-button page-back-button" href="/expenses" aria-label="Back to expenses">
        <ArrowLeft />
      </Link>
      <PageHeader
        eyebrow="Finance Control"
        title="Create Expense"
        description="Submit an operational expense request for approval before payment and receipt details are added."
        action={<span className="shift-chip"><i /> Draft</span>}
      />
      <div className="purchase-create-layout">
        <div className="purchase-create-main">
          <Panel title="Expense Details" icon={ReceiptText}>
            <div className="purchase-form-grid expense-form-grid">
              <label>
                Category *
                <select value={category} onChange={(event) => setCategory(event.target.value)}>
                  {categories.map((option) => <option key={option}>{option}</option>)}
                </select>
              </label>
              <label>
                Expense Date *
                <input type="date" value={expenseDate} onChange={(event) => setExpenseDate(event.target.value)} />
              </label>
              <label>
                Requester *
                <input value={requester} onChange={(event) => setRequester(event.target.value)} />
              </label>
              <label>
                Amount *
                <input value={Number(amount || 0).toLocaleString()} onChange={(event) => setAmount(String(parseAmount(event.target.value)))} inputMode="numeric" />
              </label>
              <label className="wide">
                Description *
                <textarea value={description} onChange={(event) => setDescription(event.target.value)} />
              </label>
              <label className="wide">
                Notes
                <textarea value={notes} onChange={(event) => setNotes(event.target.value)} placeholder="Add operational context for review and approval..." />
              </label>
            </div>
          </Panel>
        </div>
        <aside className="purchase-summary panel">
          <StatusBadge>Draft</StatusBadge>
          <h2>Expense Summary</h2>
          <div><span>Category</span><b>{category}</b></div>
          <div><span>Requester</span><b>{requester}</b></div>
          <div><span>Date</span><b>{expenseDate}</b></div>
          <div className="total"><span>Total Expense</span><strong>₦{numericAmount.toLocaleString()}</strong></div>
          <button className="action-button" onClick={() => setSaved(true)} type="button"><Check /> Create Expense</button>
        </aside>
      </div>
      {saved && (
        <div className="modal-backdrop" role="presentation">
          <div className="success-modal" role="dialog" aria-modal="true" aria-labelledby="expense-success-title">
            <div className="success-icon">✓</div>
            <h2 id="expense-success-title">Expense Created Successfully</h2>
            <p>The expense request has been recorded and is ready for approval.</p>
            <button className="action-button" onClick={() => setSaved(false)} type="button">Done</button>
          </div>
        </div>
      )}
    </>
  )
}

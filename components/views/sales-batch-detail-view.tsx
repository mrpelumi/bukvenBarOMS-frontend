'use client'

import Link from 'next/link'
import { ArrowLeft, CreditCard, Package, ReceiptText } from 'lucide-react'
import { PageHeader } from '@/components/ui/page-header'
import { Panel } from '@/components/ui/panel'
import { StatusBadge } from '@/components/ui/status-badge'
import { useSalesBatchQuery } from '@/lib/query/sales'
import type { SalesBatchResponse } from '@/lib/api/sales'

function money(value: number) {
  return `₦${value.toLocaleString()}`
}

function formatDateTime(value?: string) {
  if (!value) {
    return 'Not recorded'
  }

  const parsed = new Date(value)

  if (Number.isNaN(parsed.getTime())) {
    return 'Not recorded'
  }

  return new Intl.DateTimeFormat('en-NG', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(parsed)
}

function totalQuantity(batch: SalesBatchResponse) {
  return batch.items.reduce((sum, item) => sum + item.quantity, 0)
}

export function SalesBatchDetailView({ batchNumber }: { batchNumber: string }) {
  const salesBatchQuery = useSalesBatchQuery(batchNumber)
  const batch = salesBatchQuery.data

  return (
    <>
      <Link className="icon-button page-back-button" href="/sales/transactions" aria-label="Back to sales transactions">
        <ArrowLeft />
      </Link>
      <PageHeader
        eyebrow="Revenue"
        title={batch?.batchNumber ?? 'Sales Batch Details'}
        description="Review the sales batch, payment allocations, and each product sold."
        action={batch ? <StatusBadge>{batch.status}</StatusBadge> : null}
      />
      {salesBatchQuery.isLoading && (
        <div className="table-empty">Loading sales batch details...</div>
      )}
      {salesBatchQuery.isError && (
        <div className="table-empty">Sales batch details could not be loaded. Please check the batch number and try again.</div>
      )}
      {salesBatchQuery.isSuccess && batch && (
        <div className="sales-batch-detail-layout">
          <div className="sales-batch-detail-main">
            <Panel title="Batch Summary" icon={ReceiptText}>
              <div className="detail-card">
                <div className="detail-fields three">
                  <div className="read-only-field">
                    <span>Batch Number</span>
                    <strong>{batch.batchNumber}</strong>
                  </div>
                  <div className="read-only-field">
                    <span>Owner ID</span>
                    <strong>{batch.ownerId}</strong>
                  </div>
                  <div className="read-only-field">
                    <span>Created</span>
                    <strong>{formatDateTime(batch.createdAt)}</strong>
                  </div>
                  <div className="read-only-field">
                    <span>Updated</span>
                    <strong>{formatDateTime(batch.updatedAt)}</strong>
                  </div>
                  <div className="read-only-field">
                    <span>Sales Items</span>
                    <strong>{batch.items.length}</strong>
                  </div>
                  <div className="read-only-field">
                    <span>Total Quantity</span>
                    <strong>{totalQuantity(batch).toLocaleString()}</strong>
                  </div>
                  <div className="read-only-field">
                    <span>Total Amount</span>
                    <strong className="amber-text">{money(batch.totalAmount)}</strong>
                  </div>
                </div>
              </div>
            </Panel>
            <Panel title="Sales Items" icon={Package} countLabel={`${batch.items.length} ITEMS`}>
              <div className="sales-batch-items-table">
                <div className="table-head sales-batch-items-head">
                  <span>PRODUCT</span>
                  <span>SKU</span>
                  <span>QTY</span>
                  <span>UNIT PRICE</span>
                  <span>LINE TOTAL</span>
                </div>
                {batch.items.map((item) => (
                  <div className="sales-batch-item-row" key={item.id}>
                    <strong>{item.productName}</strong>
                    <span>{item.productSku}</span>
                    <span>{item.quantity.toLocaleString()}</span>
                    <span>{money(item.unitPrice)}</span>
                    <strong>{money(item.lineTotal)}</strong>
                  </div>
                ))}
              </div>
            </Panel>
          </div>
          <aside className="sales-batch-detail-side">
            <Panel title="Payments" icon={CreditCard} countLabel={`${batch.payments.length} PAYMENTS`}>
              <div className="sales-batch-payments">
                {batch.payments.length === 0 && (
                  <div className="table-empty">No payments were recorded for this batch.</div>
                )}
                {batch.payments.map((payment) => (
                  <div className="sales-batch-payment-row" key={payment.id}>
                    <span>{payment.method}</span>
                    <strong>{money(payment.amount)}</strong>
                  </div>
                ))}
              </div>
            </Panel>
          </aside>
        </div>
      )}
    </>
  )
}

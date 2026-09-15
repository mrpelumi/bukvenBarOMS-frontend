'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { CalendarDays, CheckCircle2, Plus, Search, X } from 'lucide-react'
import { PageHeader } from '@/components/ui/page-header'
import { Panel } from '@/components/ui/panel'
import { ActionButton } from '@/components/ui/action-button'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { StatusBadge } from '@/components/ui/status-badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import type { SalesBatchResponse } from '@/lib/api/sales'
import { useSalesBatchesQuery } from '@/lib/query/sales'

type StatusFilter = 'all' | string

function money(value: number) {
  return `₦${value.toLocaleString()}`
}

function salesBatchDate(batch: SalesBatchResponse) {
  return batch.createdAt ? new Date(batch.createdAt) : null
}

function saleDateInputValue(batch: SalesBatchResponse) {
  const parsed = salesBatchDate(batch)

  if (!parsed || Number.isNaN(parsed.getTime())) {
    return ''
  }

  const month = String(parsed.getMonth() + 1).padStart(2, '0')
  const day = String(parsed.getDate()).padStart(2, '0')

  return `${parsed.getFullYear()}-${month}-${day}`
}

function statusFilterLabel(value: StatusFilter) {
  return value === 'all' ? 'All Statuses' : value
}

function formatDateTime(batch: SalesBatchResponse) {
  const parsed = salesBatchDate(batch)

  if (!parsed || Number.isNaN(parsed.getTime())) {
    return 'Not recorded'
  }

  return new Intl.DateTimeFormat('en-NG', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(parsed)
}

function itemSummary(batch: SalesBatchResponse) {
  if (!batch.items.length) {
    return 'No items'
  }

  const firstItem = batch.items[0]
  const totalQuantity = batch.items.reduce((sum, item) => sum + item.quantity, 0)
  const extraItemCount = batch.items.length - 1

  return extraItemCount > 0
    ? `${firstItem.productName} +${extraItemCount} more (${totalQuantity} units)`
    : `${firstItem.productName} (${totalQuantity} unit${totalQuantity === 1 ? '' : 's'})`
}

function itemCountLabel(batch: SalesBatchResponse) {
  return `${batch.items.length} item${batch.items.length === 1 ? '' : 's'}`
}

export function SalesTransactionsView() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [page, setPage] = useState(0)
  const salesBatchesQuery = useSalesBatchesQuery(page)
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState<StatusFilter>('all')
  const [selectedDate, setSelectedDate] = useState('')
  const [showSalesCreatedAlert, setShowSalesCreatedAlert] = useState(false)
  const salesBatchesPage = salesBatchesQuery.data
  const salesBatches = salesBatchesPage?.content ?? []
  const statuses = useMemo(
    () => Array.from(new Set(salesBatches.map((batch) => batch.status))).sort(),
    [salesBatches],
  )
  const filtered = salesBatches.filter((batch) =>
    `${batch.batchNumber} ${batch.status} ${itemSummary(batch)} ${itemCountLabel(batch)}`.toLowerCase().includes(query.toLowerCase()) &&
    (status === 'all' || batch.status === status) &&
    (!selectedDate || saleDateInputValue(batch) === selectedDate)
  )

  useEffect(() => {
    if (searchParams.get('salesBatchCreated') !== '1') {
      return
    }

    setShowSalesCreatedAlert(true)
    router.replace('/sales/transactions')
  }, [router, searchParams])

  return (
    <>
      <PageHeader
        eyebrow="Revenue"
        title="Sales Transactions"
        description="View and filter recorded sales transactions across all venues."
        action={<ActionButton href="/sales/batch"><Plus /> Add Sales Batch</ActionButton>}
      />
      {showSalesCreatedAlert && (
        <Alert className="sales-success-alert" variant="success">
          <CheckCircle2 />
          <AlertTitle>Sales batch finalized</AlertTitle>
          <AlertDescription>
            <p>The sales batch was added successfully and inventory records have been refreshed.</p>
          </AlertDescription>
          <button
            aria-label="Dismiss sales batch success alert"
            className="sales-success-alert-dismiss"
            onClick={() => setShowSalesCreatedAlert(false)}
            type="button"
          >
            <X />
          </button>
        </Alert>
      )}
      <Panel title="Transactions" countLabel={`${filtered.length} BATCHES`}>
        <div className="product-catalog sales-transactions-table">
          <div className="inventory-toolbar">
            <label className="table-search">
              <Search />
              <input
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value)
                  setPage(0)
                }}
                placeholder="Filter sales batches..."
              />
            </label>
            <div className="catalog-filters">
              <label className="catalog-filter">
                Status:
                <Select<StatusFilter>
                  value={status}
                  onValueChange={(value) => {
                    setStatus(value ?? 'all')
                    setPage(0)
                  }}
                  itemToStringLabel={statusFilterLabel}
                >
                  <SelectTrigger aria-label="Filter transactions by status">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Statuses</SelectItem>
                    {statuses.map((option) => (
                      <SelectItem key={option} value={option}>
                        {option}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </label>
              <label className="date-picker-filter">
                <CalendarDays />
                <input
                  aria-label="Filter transactions by date"
                  type="date"
                  value={selectedDate}
                  onChange={(event) => {
                    setSelectedDate(event.target.value)
                    setPage(0)
                  }}
                />
              </label>
            </div>
          </div>
          <div className="table-head recent-sales-head">
            <span>BATCH NO.</span>
            <span>ITEMS</span>
            <span>CREATED</span>
            <span>TOTAL</span>
            <span>STATUS</span>
          </div>
          {salesBatchesQuery.isLoading && (
            <div className="table-empty">Loading sales batches...</div>
          )}
          {salesBatchesQuery.isError && (
            <div className="table-empty">Sales batches could not be loaded. Please check the backend service and try again.</div>
          )}
          {!salesBatchesQuery.isLoading && !salesBatchesQuery.isError && filtered.length === 0 && (
            <div className="table-empty">No sales batches match the current filters.</div>
          )}
          {filtered.map((batch) => (
            <div className="recent-sale-row" key={batch.id}>
              <Link className="table-record-link" href={`/sales/transactions/${encodeURIComponent(batch.batchNumber)}`}>
                {batch.batchNumber}
              </Link>
              <strong>{itemCountLabel(batch)}</strong>
              <span>{formatDateTime(batch)}</span>
              <strong>{money(batch.totalAmount)}</strong>
              <StatusBadge>{batch.status}</StatusBadge>
            </div>
          ))}
          <div className="table-footer">
            Showing {salesBatchesPage && filtered.length ? salesBatchesPage.page * salesBatchesPage.size + 1 : 0}-{salesBatchesPage ? salesBatchesPage.page * salesBatchesPage.size + filtered.length : 0} of {salesBatchesPage?.totalElements ?? 0} batches
            <span>
              <button disabled={!salesBatchesPage || salesBatchesPage.first} onClick={() => setPage(Math.max(0, page - 1))}>Prev</button>
              <button disabled={!salesBatchesPage || salesBatchesPage.last} onClick={() => setPage(page + 1)}>Next</button>
            </span>
          </div>
        </div>
      </Panel>
    </>
  )
}

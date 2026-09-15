'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { Select as BaseSelect } from '@base-ui/react/select'
import { ArrowRight, ChartBar as BarChart3, CalendarDays, Check, ChevronDown, DollarSign, Plus, Search } from 'lucide-react'
import { PageHeader } from '@/components/ui/page-header'
import { Panel } from '@/components/ui/panel'
import { StatCard } from '@/components/ui/stat-card'
import { StatusBadge } from '@/components/ui/status-badge'
import { ActionButton } from '@/components/ui/action-button'
import { CompositionDonutChart, VerticalMetricChart } from '@/components/ui/nivo-charts'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import type { SalesBatchResponse, SalesKpiResponse, SalesPerformanceTrendPeriod } from '@/lib/api/sales'
import { useSalesBatchesQuery, useSalesPerformanceQuery } from '@/lib/query/sales'

type StatusFilter = 'all' | string
type ChartColor = 'revenue' | 'beer' | 'spirits' | 'champagne' | 'wine' | 'cocktails' | 'mixers'

const trendPeriods: Array<{
  value: SalesPerformanceTrendPeriod
  label: string
}> = [
  {
    value: '7-days',
    label: 'Last 7 days',
  },
  {
    value: '4-weeks',
    label: 'Last 4 weeks',
  },
  {
    value: '6-months',
    label: 'Last 6 months',
  },
]

const kpiPresentation: Record<string, { tone: 'amber' | 'blue' | 'red'; icon: typeof DollarSign }> = {
  salesThisMonth: { tone: 'amber', icon: DollarSign },
  salesThisWeek: { tone: 'blue', icon: BarChart3 },
  previousDay: { tone: 'red', icon: CalendarDays },
}

const defaultKpis: SalesKpiResponse[] = [
  {
    key: 'salesThisMonth',
    title: 'Sales This Month',
    amount: 0,
    detail: '0% vs last month',
    trend: 'up',
  },
  {
    key: 'salesThisWeek',
    title: 'Sales This Week',
    amount: 0,
    detail: '0% vs last week',
    trend: 'up',
  },
  {
    key: 'previousDay',
    title: 'Previous Day',
    amount: 0,
    detail: '0% vs prior day',
    trend: 'up',
  },
]

const defaultRevenueMixData = [
  {
    id: 'no-sales',
    label: 'No Sales',
    value: 100,
    amount: 0,
    color: 'revenue' as const,
  },
]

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

function chartMoney(value: number) {
  const absoluteValue = Math.abs(value)

  if (absoluteValue === 0) {
    return '₦0'
  }

  if (absoluteValue >= 1_000_000) {
    return `₦${(value / 1_000_000).toLocaleString()}M`
  }

  return `₦${value.toLocaleString()}`
}

function kpiMoney(value: number) {
  return `₦${value.toLocaleString()}`
}

function transactionMoney(value: number) {
  return `₦${value.toLocaleString()}`
}

function revenueMixColor(id: string): ChartColor {
  const normalized = id.toLowerCase()

  if (
    normalized === 'beer' ||
    normalized === 'spirits' ||
    normalized === 'champagne' ||
    normalized === 'wine' ||
    normalized === 'cocktails' ||
    normalized === 'mixers'
  ) {
    return normalized
  }

  return 'revenue'
}

function kpiCardPresentation(kpi: SalesKpiResponse) {
  return kpiPresentation[kpi.key] ?? { tone: 'amber' as const, icon: DollarSign }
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

export function SalesView() {
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(0)
  const salesBatchesQuery = useSalesBatchesQuery(page)
  const [trendPeriod, setTrendPeriod] = useState<SalesPerformanceTrendPeriod>('7-days')
  const salesPerformanceQuery = useSalesPerformanceQuery(trendPeriod)
  const [selectedDate, setSelectedDate] = useState('')
  const [status, setStatus] = useState<StatusFilter>('all')
  const salesPerformance = salesPerformanceQuery.data
  const salesBatchesPage = salesBatchesQuery.data
  const salesBatches = salesBatchesPage?.content ?? []
  const statuses = useMemo(
    () => Array.from(new Set(salesBatches.map((batch) => batch.status))).sort(),
    [salesBatches],
  )
  const kpis = salesPerformance?.kpis ?? defaultKpis
  const salesTrendData = salesPerformance?.salesTrendData.map((point) => ({
    ...point,
    color: 'revenue' as const,
  })) ?? []
  const revenueMixData = salesPerformance
    ? salesPerformance.revenueMixData.map((item) => ({
        ...item,
        color: revenueMixColor(item.id),
      }))
    : defaultRevenueMixData
  const filtered = salesBatches.filter((batch) =>
    `${batch.batchNumber} ${batch.status} ${itemSummary(batch)} ${itemCountLabel(batch)}`.toLowerCase().includes(query.toLowerCase()) &&
    (status === 'all' || batch.status === status) &&
    (!selectedDate || saleDateInputValue(batch) === selectedDate)
  )

  return (
    <>
      <PageHeader
        eyebrow="Revenue"
        title="Sales Performance"
        description="Track revenue and transaction activity across all venues."
        action={<ActionButton href="/sales/batch"><Plus /> Add Sales Batch</ActionButton>}
      />
      <div className="stats-grid sales-kpis">
        {kpis.map((kpi) => {
          const presentation = kpiCardPresentation(kpi)

          return (
            <StatCard
              key={kpi.key}
              title={kpi.title}
              value={kpiMoney(kpi.amount)}
              detail={kpi.detail}
              tone={presentation.tone}
              icon={presentation.icon}
              trend={kpi.trend}
            />
          )
        })}
      </div>
      {salesPerformanceQuery.isError && (
        <div className="sales-kpi-error table-empty">Sales KPIs could not be loaded. Please check the backend service and try again.</div>
      )}
      <div className="sales-trend-row">
        <Panel
          title="Sales Trend"
          selectChip={
            <BaseSelect.Root<SalesPerformanceTrendPeriod>
              value={trendPeriod}
              onValueChange={(value) => value && setTrendPeriod(value)}
              items={trendPeriods.map(({ value, label }) => ({ value, label }))}
            >
              <BaseSelect.Trigger className="select-chip trend-select-trigger" aria-label="Sales trend period">
                <BaseSelect.Value />
                <BaseSelect.Icon>
                  <ChevronDown />
                </BaseSelect.Icon>
              </BaseSelect.Trigger>
              <BaseSelect.Portal>
                <BaseSelect.Positioner sideOffset={6} align="end">
                  <BaseSelect.Popup className="select-popup">
                    <BaseSelect.List>
                      {trendPeriods.map((period) => (
                        <BaseSelect.Item className="select-item" key={period.value} value={period.value}>
                          <BaseSelect.ItemText>{period.label}</BaseSelect.ItemText>
                          <BaseSelect.ItemIndicator className="select-item-indicator">
                            <Check />
                          </BaseSelect.ItemIndicator>
                        </BaseSelect.Item>
                      ))}
                    </BaseSelect.List>
                  </BaseSelect.Popup>
                </BaseSelect.Positioner>
              </BaseSelect.Portal>
            </BaseSelect.Root>
          }
        >
          {salesPerformanceQuery.isError && (
            <div className="table-empty">Sales trend could not be loaded. Please check the backend service and try again.</div>
          )}
          <VerticalMetricChart
            className="sales-trend-chart-shell"
            data={salesTrendData}
            showEmptyBaseline
            spacious
            valueFormatter={chartMoney}
          />
          <p className="card-explainer">Daily revenue movement helps managers spot momentum, dips, and strongest service days.</p>
        </Panel>
        <Panel title="Revenue Mix">
          <div className="sales-summary">
            {salesPerformanceQuery.isError && (
              <div className="table-empty">Revenue mix could not be loaded. Please check the backend service and try again.</div>
            )}
            <CompositionDonutChart data={revenueMixData} valueFormatter={(value) => `${value}%`} />
            {revenueMixData.map((item) => (
              <div className="mix-row" key={item.id}>
                <span><i className={item.color} /> {item.label}</span>
                <b>{item.value}%</b>
              </div>
            ))}
            <p className="card-explainer">Revenue mix shows which categories drive the period&apos;s total sales.</p>
          </div>
        </Panel>
      </div>
      <Panel
        title="Recent Transactions"
        countLabel={`${filtered.length} TRANSACTIONS`}
        actions={<ActionButton href="/sales/transactions" variant="secondary">View All <ArrowRight /></ActionButton>}
      >
        <div className="sales-recent-batches-table">
          <div className="sales-table-toolbar">
            <label className="table-search">
              <Search />
              <input
                value={query}
                onChange={(e) => { setQuery(e.target.value); setPage(0) }}
                placeholder="Filter sales batches..."
              />
            </label>
            <div className="table-filters">
              <Select<StatusFilter>
                value={status}
                onValueChange={(value) => {
                  setStatus(value ?? 'all')
                  setPage(0)
                }}
                itemToStringLabel={(value) => value === 'all' ? 'All Statuses' : value}
              >
                <SelectTrigger className="filter-select-trigger" aria-label="Filter recent transactions by status">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  {statuses.map((option) => (
                    <SelectItem key={option} value={option}>{option}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <label className="date-picker-filter">
                <CalendarDays />
                <input
                  aria-label="Filter transactions by date"
                  type="date"
                  value={selectedDate}
                  onChange={(e) => { setSelectedDate(e.target.value); setPage(0) }}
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
              <strong>{transactionMoney(batch.totalAmount)}</strong>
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

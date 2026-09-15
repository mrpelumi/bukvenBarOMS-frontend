'use client'

import Link from 'next/link'
import { useState } from 'react'
import { Select } from '@base-ui/react/select'
import {
  ArrowDownRight,
  BarChart3,
  CalendarDays,
  Check,
  ChevronDown,
  ClipboardList,
  DollarSign,
  FilePlus2,
  Package,
  PackagePlus,
  ReceiptText,
  ShoppingCart,
  TriangleAlert as AlertTriangle,
  TrendingDown,
  TrendingUp,
  WalletCards,
} from 'lucide-react'
import { PageHeader } from '@/components/ui/page-header'
import { Panel } from '@/components/ui/panel'
import { StatCard } from '@/components/ui/stat-card'
import { ActionButton } from '@/components/ui/action-button'
import { StatusBadge } from '@/components/ui/status-badge'
import { CompositionDonutChart, HorizontalMetricChart, ProfitHealthChart, RevenueCostTrendChart } from '@/components/ui/nivo-charts'
import type {
  DashboardActionRequiredResponse,
  DashboardInventoryHealthResponse,
  DashboardMetricsResponse,
  DashboardPeriod,
} from '@/lib/api/dashboard'
import type { SalesBatchResponse } from '@/lib/api/sales'
import { useDashboardSummaryQuery } from '@/lib/query/dashboard'
import { useSalesBatchesQuery } from '@/lib/query/sales'

const periodOptions: Array<{ value: DashboardPeriod, label: string }> = [
  { value: 'today', label: 'Today' },
  { value: 'week', label: 'This Week' },
  { value: 'month', label: 'This Month' },
  { value: 'custom', label: 'Custom Date' },
]

const defaultDashboardMetrics: DashboardMetricsResponse = {
  revenue: 0,
  salesCost: 0,
  grossProfit: 0,
  expenses: 0,
  netProfit: 0,
  netMargin: 0,
  stockValue: 0,
  procurementPending: 0,
  stockReceived: 0,
  stockSold: 0,
  stockAdjusted: 0,
}

const defaultInventoryHealth: DashboardInventoryHealthResponse = {
  stockAvailability: 0,
  reorderRisk: 0,
  procurementFulfillment: 0,
  availableStockItems: 0,
  totalStockItems: 0,
  reorderRiskItems: 0,
  receivedOrders: 0,
  totalOrders: 0,
}

const defaultActionRequired: DashboardActionRequiredResponse = {
  criticalStockItems: 0,
  pendingExpenseApprovals: 0,
  pendingProcurementOrders: 0,
}

function money(value: number) {
  if (value >= 1000000) {
    return `₦${(value / 1000000).toFixed(value % 1000000 === 0 ? 0 : 2)}M`
  }

  return `₦${value.toLocaleString()}`
}

function percent(value: number) {
  return `${value.toFixed(1)}%`
}

function todayInputDate() {
  return new Date().toISOString().slice(0, 10)
}

function chartMoney(value: number) {
  const absoluteValue = Math.abs(value)

  if (absoluteValue >= 1000000) {
    return `₦${(value / 1000000).toLocaleString()}M`
  }

  return `₦${value.toLocaleString()}`
}

function recentSaleDate(batch: SalesBatchResponse) {
  return batch.createdAt ? new Date(batch.createdAt) : null
}

function formatDateTime(batch: SalesBatchResponse) {
  const parsed = recentSaleDate(batch)

  if (!parsed || Number.isNaN(parsed.getTime())) {
    return 'Not recorded'
  }

  return new Intl.DateTimeFormat('en-NG', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(parsed)
}

function itemCountLabel(batch: SalesBatchResponse) {
  return `${batch.items.length} item${batch.items.length === 1 ? '' : 's'}`
}

function costBreakdownColor(label: string) {
  switch (label) {
    case 'Sales Cost':
      return 'sales-cost' as const
    case 'Expenses':
      return 'expenses' as const
    case 'Procurement':
      return 'procurement' as const
    default:
      return 'stock' as const
  }
}

function inventoryMovementColor(label: string) {
  switch (label) {
    case 'Received':
      return 'profit' as const
    case 'Sold':
      return 'sales-cost' as const
    case 'Adjusted':
      return 'expenses' as const
    default:
      return 'stock' as const
  }
}

export function DashboardView() {
  const [period, setPeriod] = useState<DashboardPeriod>('today')
  const [customDate, setCustomDate] = useState(todayInputDate)
  const [salesPage, setSalesPage] = useState(0)
  const dashboardSummaryQuery = useDashboardSummaryQuery(period, period === 'custom' ? customDate : undefined)
  const salesBatchesQuery = useSalesBatchesQuery(salesPage)
  const dashboardSummary = dashboardSummaryQuery.data
  const metrics = dashboardSummary?.metrics ?? defaultDashboardMetrics
  const inventoryHealth = dashboardSummary?.inventoryHealth ?? defaultInventoryHealth
  const actionRequired = dashboardSummary?.actionRequired ?? defaultActionRequired
  const salesBatchesPage = salesBatchesQuery.data
  const recentSales = salesBatchesPage?.content ?? []
  const grossProfit = metrics.grossProfit
  const netProfit = metrics.netProfit
  const netMargin = metrics.netMargin
  const periodLabel = period === 'custom'
    ? customDate
    : periodOptions.find((option) => option.value === period)?.label ?? 'Today'
  const trendData = dashboardSummary?.revenueCostTrendData ?? []
  const costBreakdown = dashboardSummary?.costBreakdown.map((item) => ({
    ...item,
    id: item.label,
    color: costBreakdownColor(item.label),
  })) ?? []
  const movementData = dashboardSummary?.inventoryMovementData.map((item) => ({
    ...item,
    color: inventoryMovementColor(item.label),
  })) ?? []
  const inventoryHealthData = [
    { label: 'Stock Availability', value: inventoryHealth.stockAvailability, color: 'profit' as const },
    { label: 'Reorder Risk', value: inventoryHealth.reorderRisk, color: 'expenses' as const },
    { label: 'Procurement Fulfillment', value: inventoryHealth.procurementFulfillment, color: 'stock' as const },
  ]
  const totalCost = costBreakdown.reduce((sum, item) => sum + item.value, 0)
  const alertItems = [
    {
      title: 'Critical stock requires action',
      detail: `${actionRequired.criticalStockItems.toLocaleString()} stock line${actionRequired.criticalStockItems === 1 ? '' : 's'} below healthy level.`,
      href: '/inventory',
      action: 'Review Stock',
      icon: Package,
      danger: actionRequired.criticalStockItems > 0,
    },
    {
      title: 'Expenses awaiting approval',
      detail: `${actionRequired.pendingExpenseApprovals.toLocaleString()} draft expense request${actionRequired.pendingExpenseApprovals === 1 ? '' : 's'} need approval.`,
      href: '/expenses',
      action: 'Open Expenses',
      icon: ReceiptText,
    },
    {
      title: 'Procurement orders pending',
      detail: `${actionRequired.pendingProcurementOrders.toLocaleString()} purchase order${actionRequired.pendingProcurementOrders === 1 ? '' : 's'} pending approval.`,
      href: '/procurement',
      action: 'View Orders',
      icon: ClipboardList,
    },
  ]
  const actionRequiredCount =
    actionRequired.criticalStockItems +
    actionRequired.pendingExpenseApprovals +
    actionRequired.pendingProcurementOrders

  return (
    <>
      <PageHeader
        eyebrow="Operations"
        title="Management Dashboard"
        description="The immediate view of money, stock, exceptions, and recent activity across the bar."
        action={
          <>
            <ActionButton href="/sales/batch" variant="secondary"><ShoppingCart /> Sales Batch</ActionButton>
            <ActionButton href="/procurement/new" variant="secondary"><PackagePlus /> Purchase Order</ActionButton>
            <ActionButton href="/expenses/new" variant="secondary"><FilePlus2 /> Expense</ActionButton>
            <ActionButton href="/audit">Close Shift</ActionButton>
          </>
        }
      />
      <div className="dashboard-control-bar">
        <div>
          <span>Reporting Period</span>
          <strong>{periodLabel}</strong>
        </div>
        <div className="table-filters">
          <Select.Root<DashboardPeriod> value={period} onValueChange={(nextValue) => nextValue && setPeriod(nextValue)} items={periodOptions}>
            <Select.Trigger className="filter-select-trigger" aria-label="Dashboard reporting period">
              <Select.Value />
              <Select.Icon>
                <ChevronDown />
              </Select.Icon>
            </Select.Trigger>
            <Select.Portal>
              <Select.Positioner sideOffset={6} align="end">
                <Select.Popup className="select-popup">
                  <Select.List>
                    {periodOptions.map((option) => (
                      <Select.Item className="select-item" key={option.value} value={option.value}>
                        <Select.ItemText>{option.label}</Select.ItemText>
                        <Select.ItemIndicator className="select-item-indicator">
                          <Check />
                        </Select.ItemIndicator>
                      </Select.Item>
                    ))}
                  </Select.List>
                </Select.Popup>
              </Select.Positioner>
            </Select.Portal>
          </Select.Root>
          {period === 'custom' && (
            <label className="date-picker-filter">
              <CalendarDays />
              <input type="date" value={customDate} onChange={(event) => setCustomDate(event.target.value)} />
            </label>
          )}
        </div>
      </div>
      <div className="stats-grid dashboard-kpis">
        <StatCard title="Revenue" value={money(metrics.revenue)} detail={`${periodLabel} sales income`} tone="amber" icon={DollarSign} trend="up" />
        <StatCard title="Sales Cost" value={money(metrics.salesCost)} detail="Cost of goods sold" tone="blue" icon={WalletCards} trend="down" />
        <StatCard title="Gross Profit" value={money(grossProfit)} detail="Revenue less sales cost" tone="green" icon={TrendingUp} trend="up" />
        <StatCard title="Expenses" value={money(metrics.expenses)} detail="Submitted and approved costs" tone="red" icon={ReceiptText} />
        <StatCard title={netProfit >= 0 ? 'Net Profit' : 'Net Loss'} value={money(Math.abs(netProfit))} detail={`${percent(netMargin)} net margin`} tone={netProfit >= 0 ? 'green' : 'red'} icon={netProfit >= 0 ? TrendingUp : TrendingDown} trend={netProfit >= 0 ? 'up' : 'down'} />
        <StatCard title="Stock Value" value={money(metrics.stockValue)} detail="Current inventory on hand" tone="blue" icon={Package} />
      </div>
      <div className="dashboard-main-grid">
        <Panel title="Action Required" icon={AlertTriangle} count={actionRequiredCount}>
          <div className="alert-list">
            {dashboardSummaryQuery.isError && (
              <div className="table-empty">Dashboard action items could not be loaded. Please check the backend service and try again.</div>
            )}
            {alertItems.map(({ title, detail, href, action, icon: Icon, danger }) => (
              <div className={`alert-row ${danger ? 'danger' : ''}`} key={title}>
                <div className="alert-icon">
                  <Icon />
                </div>
                <div>
                  <strong>{title}</strong>
                  <p>{detail}</p>
                </div>
                <Link className="alert-action" href={href}>{action}</Link>
              </div>
            ))}
          </div>
        </Panel>
        <Panel title="Revenue vs Cost Trend" icon={BarChart3} actions={<span className="select-chip">{periodLabel}</span>}>
          {dashboardSummaryQuery.isError && (
            <div className="table-empty">Revenue trend could not be loaded. Please check the backend service and try again.</div>
          )}
          <RevenueCostTrendChart
            className="dashboard-revenue-trend-chart-shell"
            data={trendData}
            valueFormatter={chartMoney}
            showEmptyBaseline
          />
        </Panel>
        <div className="dashboard-insight-row">
          <Panel title="Cost Breakdown" icon={ReceiptText}>
            <div className="dashboard-cost-stack">
              <CompositionDonutChart data={costBreakdown} valueFormatter={money} />
              <div className="composition-list">
                {costBreakdown.map((item) => (
                  <div key={item.id}>
                    <span><i className={item.color} /> {item.label}</span>
                    <b>{money(item.value)}</b>
                    <small>{percent(totalCost ? (item.value / totalCost) * 100 : 0)}</small>
                  </div>
                ))}
              </div>
            </div>
          </Panel>
          <Panel title="Inventory Movement" icon={ArrowDownRight}>
            <HorizontalMetricChart data={movementData} valueFormatter={(value) => value.toLocaleString()} showEmptyBaseline hideXAxis />
          </Panel>
          <Panel title="Inventory Health" icon={Package}>
            <div className="dashboard-mini-kpi">
              <span>Availability, reorder exposure, and purchase order progress</span>
              <strong>{percent(inventoryHealthData[0].value)}</strong>
              <ProfitHealthChart data={inventoryHealthData} valueFormatter={percent} />
              <p>{inventoryHealth.availableStockItems} of {inventoryHealth.totalStockItems} stock lines are healthy, {inventoryHealth.reorderRiskItems} need reorder attention, and {inventoryHealth.receivedOrders} of {inventoryHealth.totalOrders} purchase orders are received.</p>
            </div>
          </Panel>
        </div>
        <Panel title="Recent Sales" icon={ShoppingCart} actions={<Link className="select-chip" href="/sales/transactions">View Transactions</Link>}>
          <div className="dashboard-sales-table sales-recent-batches-table">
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
            {!salesBatchesQuery.isLoading && !salesBatchesQuery.isError && recentSales.length === 0 && (
              <div className="table-empty">No sales batches have been recorded yet.</div>
            )}
            {recentSales.map((batch) => (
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
              Showing {salesBatchesPage && recentSales.length ? salesBatchesPage.page * salesBatchesPage.size + 1 : 0}-{salesBatchesPage ? salesBatchesPage.page * salesBatchesPage.size + recentSales.length : 0} of {salesBatchesPage?.totalElements ?? 0} recent sales
              <span>
                <button disabled={!salesBatchesPage || salesBatchesPage.first} onClick={() => setSalesPage(Math.max(0, salesPage - 1))}>Prev</button>
                <button disabled={!salesBatchesPage || salesBatchesPage.last} onClick={() => setSalesPage(salesPage + 1)}>Next</button>
              </span>
            </div>
          </div>
        </Panel>
      </div>
    </>
  )
}

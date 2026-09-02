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
import { auditRecords, orders, stockRows } from '@/lib/data'

type DashboardPeriod = 'today' | 'week' | 'month' | 'custom'

const periodOptions: Array<{ value: DashboardPeriod, label: string }> = [
  { value: 'today', label: 'Today' },
  { value: 'week', label: 'This Week' },
  { value: 'month', label: 'This Month' },
  { value: 'custom', label: 'Custom Date' },
]

const dashboardMetrics: Record<DashboardPeriod, {
  revenue: number
  salesCost: number
  expenses: number
  stockValue: number
  procurementPending: number
  stockReceived: number
  stockSold: number
  stockAdjusted: number
}> = {
  today: {
    revenue: 12450000,
    salesCost: 3760000,
    expenses: 92500,
    stockValue: 24800000,
    procurementPending: 4820000,
    stockReceived: 48,
    stockSold: 36,
    stockAdjusted: 6,
  },
  week: {
    revenue: 48600000,
    salesCost: 14200000,
    expenses: 472000,
    stockValue: 24800000,
    procurementPending: 8455000,
    stockReceived: 2450,
    stockSold: 3180,
    stockAdjusted: 118,
  },
  month: {
    revenue: 184200000,
    salesCost: 52600000,
    expenses: 3120000,
    stockValue: 24800000,
    procurementPending: 12450000,
    stockReceived: 8620,
    stockSold: 12480,
    stockAdjusted: 420,
  },
  custom: {
    revenue: 1240000,
    salesCost: 368000,
    expenses: 92500,
    stockValue: 24800000,
    procurementPending: 845500,
    stockReceived: 48,
    stockSold: 12,
    stockAdjusted: 6,
  },
}

const alertItems = [
  {
    title: 'Critical stock requires action',
    detail: 'Beer, mixers, and fast-moving spirits are below reorder level.',
    href: '/inventory',
    action: 'Review Stock',
    icon: Package,
    danger: true,
  },
  {
    title: 'Expenses awaiting approval',
    detail: 'Submitted expense requests need manager approval before payment is recorded.',
    href: '/expenses',
    action: 'Open Expenses',
    icon: ReceiptText,
  },
  {
    title: 'Procurement orders pending',
    detail: 'Open purchase orders are waiting for supplier follow-up or receiving.',
    href: '/procurement',
    action: 'View Orders',
    icon: ClipboardList,
  },
]

const movementSummary = [
  { label: 'Received', key: 'stockReceived', className: 'profit' },
  { label: 'Sold', key: 'stockSold', className: 'sales-cost' },
  { label: 'Adjusted', key: 'stockAdjusted', className: 'expenses' },
] as const

const trendSplits: Record<DashboardPeriod, Array<{ label: string, weight: number }>> = {
  today: [{ label: 'Today', weight: 1 }],
  week: [
    { label: 'Mon', weight: 0.12 },
    { label: 'Tue', weight: 0.15 },
    { label: 'Wed', weight: 0.13 },
    { label: 'Thu', weight: 0.18 },
    { label: 'Fri', weight: 0.17 },
    { label: 'Sat', weight: 0.2 },
    { label: 'Sun', weight: 0.05 },
  ],
  month: [
    { label: 'Week 1', weight: 0.2 },
    { label: 'Week 2', weight: 0.24 },
    { label: 'Week 3', weight: 0.26 },
    { label: 'Week 4', weight: 0.3 },
  ],
  custom: [{ label: 'Selected Date', weight: 1 }],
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

function toMillions(value: number) {
  return Number((value / 1000000).toFixed(2))
}

function ratioPercentage(value: number, total: number) {
  return total ? (value / total) * 100 : 0
}

export function DashboardView() {
  const [period, setPeriod] = useState<DashboardPeriod>('today')
  const [customDate, setCustomDate] = useState('2026-08-30')
  const metrics = dashboardMetrics[period]
  const grossProfit = metrics.revenue - metrics.salesCost
  const netProfit = grossProfit - metrics.expenses
  const netMargin = metrics.revenue ? (netProfit / metrics.revenue) * 100 : 0
  const periodLabel = period === 'custom'
    ? customDate
    : periodOptions.find((option) => option.value === period)?.label ?? 'Today'
  const trendData = trendSplits[period].map((item) => ({
    label: period === 'custom' ? customDate : item.label,
    revenue: toMillions(metrics.revenue * item.weight),
    salesCost: toMillions(metrics.salesCost * item.weight),
  }))
  const totalCost = metrics.salesCost + metrics.expenses + metrics.procurementPending
  const costBreakdown = [
    { id: 'salesCost', label: 'Sales Cost', value: metrics.salesCost, color: 'sales-cost' as const, note: 'COGS' },
    { id: 'expenses', label: 'Expenses', value: metrics.expenses, color: 'expenses' as const, note: 'OPEX' },
    { id: 'procurement', label: 'Procurement', value: metrics.procurementPending, color: 'procurement' as const, note: 'Open PO' },
  ]
  const movementData = movementSummary.map((item) => ({
    label: item.label,
    value: metrics[item.key],
    color: item.className,
  }))
  const availableStockItems = stockRows.filter((item) => item.status === 'In Stock').length
  const reorderRiskItems = stockRows.filter((item) => item.status === 'Low' || item.status === 'Critical').length
  const receivedOrders = orders.filter((order) => order.status === 'RECEIVED').length
  const inventoryHealthData = [
    { label: 'Stock Availability', value: ratioPercentage(availableStockItems, stockRows.length), color: 'profit' as const },
    { label: 'Reorder Risk', value: ratioPercentage(reorderRiskItems, stockRows.length), color: 'expenses' as const },
    { label: 'Procurement Fulfillment', value: ratioPercentage(receivedOrders, orders.length), color: 'stock' as const },
  ]
  const latestActivity = auditRecords.slice(0, 5)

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
          <span>Current Shift</span>
          <strong>Evening Shift</strong>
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
        <Panel title="Action Required" icon={AlertTriangle} count={alertItems.length}>
          <div className="alert-list">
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
          <RevenueCostTrendChart data={trendData} valueFormatter={(value) => `₦${value.toLocaleString()}M`} />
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
                    <small>{totalCost ? percent((item.value / totalCost) * 100) : item.note}</small>
                  </div>
                ))}
              </div>
            </div>
          </Panel>
          <Panel title="Inventory Movement" icon={ArrowDownRight}>
            <HorizontalMetricChart data={movementData} valueFormatter={(value) => value.toLocaleString()} />
          </Panel>
          <Panel title="Inventory Health" icon={Package}>
            <div className="dashboard-mini-kpi">
              <span>Availability, reorder exposure, and purchase order progress</span>
              <strong>{percent(inventoryHealthData[0].value)}</strong>
              <ProfitHealthChart data={inventoryHealthData} valueFormatter={percent} />
              <p>{availableStockItems} of {stockRows.length} stock lines are healthy, {reorderRiskItems} need reorder attention, and {receivedOrders} of {orders.length} purchase orders are received.</p>
            </div>
          </Panel>
        </div>
        <Panel title="Latest Activity" icon={ClipboardList} actions={<Link className="select-chip" href="/audit">Open Audit</Link>}>
          <div className="dashboard-audit-table">
            <div className="table-head audit-head">
              <span>AUDIT ID</span>
              <span>ACTOR</span>
              <span>ACTION</span>
              <span>MODULE</span>
              <span>REFERENCE</span>
              <span>TIME</span>
              <span>STATUS</span>
            </div>
            {latestActivity.map((record) => (
              <div className="audit-row" key={record.id}>
                <span className="amber-text">{record.id}</span>
                <strong>{record.actor}</strong>
                <span>{record.action}</span>
                <span>{record.module}</span>
                <span>{record.reference}</span>
                <span>{record.time}</span>
                <StatusBadge>{record.status}</StatusBadge>
              </div>
            ))}
            <div className="table-footer">
              Showing 1-{latestActivity.length} of {auditRecords.length} audit events
              <Link className="table-footer-link" href="/audit">View Audit Trail</Link>
            </div>
          </div>
        </Panel>
      </div>
    </>
  )
}

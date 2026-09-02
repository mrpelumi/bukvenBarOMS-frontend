'use client'

import { useState } from 'react'
import { Select } from '@base-ui/react/select'
import { CalendarDays, ChartBar, Check, ChevronDown, Download, FileText, Package, ReceiptText, TrendingDown, TrendingUp, WalletCards } from 'lucide-react'
import { PageHeader } from '@/components/ui/page-header'
import { Panel } from '@/components/ui/panel'
import { StatCard } from '@/components/ui/stat-card'
import { ActionButton } from '@/components/ui/action-button'
import { CompositionDonutChart, HorizontalMetricChart, ProfitHealthChart } from '@/components/ui/nivo-charts'

type ReportPeriod = 'month' | 'six-months' | 'date' | 'year' | 'week'

const periodOptions: Array<{ value: ReportPeriod, label: string }> = [
  { value: 'month', label: 'This Month' },
  { value: 'six-months', label: 'Last 6 Months' },
  { value: 'date', label: 'Specific Date' },
  { value: 'year', label: 'This Year' },
  { value: 'week', label: 'This Week' },
]

const reportMetrics: Record<ReportPeriod, {
  revenue: number
  salesCost: number
  expensesCost: number
  procurementCost: number
  stockValue: number
}> = {
  month: { revenue: 18420000, salesCost: 5260000, expensesCost: 3120000, procurementCost: 12450000, stockValue: 24800000 },
  'six-months': { revenue: 98240000, salesCost: 29480000, expensesCost: 17860000, procurementCost: 68200000, stockValue: 24800000 },
  date: { revenue: 1240000, salesCost: 368000, expensesCost: 92500, procurementCost: 845500, stockValue: 24800000 },
  year: { revenue: 228900000, salesCost: 68250000, expensesCost: 43800000, procurementCost: 146300000, stockValue: 24800000 },
  week: { revenue: 4860000, salesCost: 1420000, expensesCost: 472000, procurementCost: 4820000, stockValue: 24800000 },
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

export function ReportsView() {
  const [period, setPeriod] = useState<ReportPeriod>('month')
  const [selectedDate, setSelectedDate] = useState('2026-08-30')
  const metrics = reportMetrics[period]
  const grossProfit = metrics.revenue - metrics.salesCost
  const netProfit = metrics.revenue - metrics.salesCost - metrics.expensesCost
  const grossMargin = metrics.revenue ? (grossProfit / metrics.revenue) * 100 : 0
  const netMargin = metrics.revenue ? (netProfit / metrics.revenue) * 100 : 0
  const profitTone = netProfit >= 0 ? 'green' as const : 'red' as const
  const profitLabel = netProfit >= 0 ? 'Profit' : 'Loss'
  const revenueCostBars = [
    { label: 'Revenue', value: metrics.revenue, color: 'revenue' as const },
    { label: 'Sales Cost', value: metrics.salesCost, color: 'sales-cost' as const },
    { label: 'Expenses', value: metrics.expensesCost, color: 'expenses' as const },
    { label: 'Profit', value: Math.max(netProfit, 0), color: 'profit' as const },
  ]
  const costBreakdown = [
    { id: 'procurement', label: 'Procurement Cost', value: metrics.procurementCost, color: 'procurement' as const },
    { id: 'salesCost', label: 'Sales Cost', value: metrics.salesCost, color: 'sales-cost' as const },
    { id: 'expenses', label: 'Expenses Cost', value: metrics.expensesCost, color: 'expenses' as const },
  ]
  const totalCost = costBreakdown.reduce((sum, item) => sum + item.value, 0)
  const healthData = [
    { label: 'Gross Margin', value: Math.max(Math.min(grossMargin, 100), 0), color: 'profit' as const },
    { label: 'Net Margin', value: Math.max(Math.min(Math.abs(netMargin), 100), 0), color: netProfit >= 0 ? 'profit' as const : 'expenses' as const },
    { label: 'Stock Coverage', value: Math.max(Math.min(metrics.procurementCost ? (metrics.stockValue / metrics.procurementCost) * 100 : 0, 100), 0), color: 'stock' as const },
  ]
  const activePeriodLabel = period === 'date'
    ? selectedDate
    : periodOptions.find((option) => option.value === period)?.label ?? 'This Month'

  return (
    <>
      <PageHeader
        eyebrow="Management"
        title="Reports"
        description="Generate operational reports that reconcile against source transactions."
        action={<ActionButton><Download /> Export Pack</ActionButton>}
      />
      <div className="report-filter-bar">
        <div>
          <span>Reporting Period</span>
          <strong>{activePeriodLabel}</strong>
        </div>
        <div className="table-filters">
          <Select.Root<ReportPeriod> value={period} onValueChange={(nextValue) => nextValue && setPeriod(nextValue)} items={periodOptions}>
            <Select.Trigger className="filter-select-trigger" aria-label="Reporting period">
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
          {period === 'date' && (
            <label className="date-picker-filter">
              <CalendarDays />
              <input type="date" value={selectedDate} onChange={(event) => setSelectedDate(event.target.value)} />
            </label>
          )}
        </div>
      </div>
      <div className="stats-grid">
        <StatCard title="Revenue" value={money(metrics.revenue)} detail="Sales income for period" tone="amber" icon={ChartBar} trend="up" />
        <StatCard title="Sales Cost" value={money(metrics.salesCost)} detail="Estimated cost of goods sold" tone="blue" icon={WalletCards} trend="down" />
        <StatCard title="Total Expenses Cost" value={money(metrics.expensesCost)} detail="Expense requests and approved costs" tone="red" icon={ReceiptText} />
        <StatCard title="Total Procurement Cost" value={money(metrics.procurementCost)} detail="Purchase orders raised" tone="amber" icon={FileText} />
        <StatCard title="Current Stock Value" value={money(metrics.stockValue)} detail="Inventory valuation on hand" tone="blue" icon={Package} />
        <StatCard title={profitLabel} value={money(Math.abs(netProfit))} detail={`Gross profit ${money(grossProfit)}`} tone={profitTone} icon={netProfit >= 0 ? TrendingUp : TrendingDown} trend={netProfit >= 0 ? 'up' : 'down'} />
      </div>
      <div className="report-chart-grid">
        <Panel title="Revenue vs Cost" icon={ChartBar} actions={<span className="select-chip">{activePeriodLabel}</span>}>
          <HorizontalMetricChart data={revenueCostBars} valueFormatter={money} />
        </Panel>
        <Panel title="Cost Composition" icon={ReceiptText}>
          <div className="cost-composition">
            <CompositionDonutChart data={costBreakdown} valueFormatter={money} />
            <div className="composition-list">
              {costBreakdown.map((item) => (
                <div key={item.label}>
                  <span><i className={item.color} /> {item.label}</span>
                  <b>{money(item.value)}</b>
                  <small>{percent(totalCost ? (item.value / totalCost) * 100 : 0)}</small>
                </div>
              ))}
            </div>
          </div>
        </Panel>
        <Panel title="Profit Health" icon={netProfit >= 0 ? TrendingUp : TrendingDown}>
          <div className="profit-health">
            <ProfitHealthChart data={healthData} valueFormatter={percent} />
          </div>
        </Panel>
      </div>
    </>
  )
}

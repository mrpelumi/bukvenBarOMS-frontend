'use client'

import { useState } from 'react'
import { Select } from '@base-ui/react/select'
import { CalendarDays, ChartBar, Check, ChevronDown, Download, FileText, Package, ReceiptText, TrendingDown, TrendingUp, WalletCards } from 'lucide-react'
import { PageHeader } from '@/components/ui/page-header'
import { Panel } from '@/components/ui/panel'
import { StatCard } from '@/components/ui/stat-card'
import { ActionButton } from '@/components/ui/action-button'
import { CompositionDonutChart, HorizontalMetricChart, ProfitHealthChart } from '@/components/ui/nivo-charts'
import type { ReportMetricsResponse, ReportPeriod } from '@/lib/api/reports'
import { useReportSummaryQuery } from '@/lib/query/reports'

const periodOptions: Array<{ value: ReportPeriod, label: string }> = [
  { value: 'month', label: 'This Month' },
  { value: 'six-months', label: 'Last 6 Months' },
  { value: 'date', label: 'Specific Date' },
  { value: 'year', label: 'This Year' },
  { value: 'week', label: 'This Week' },
]

const defaultReportMetrics: ReportMetricsResponse = {
  revenue: 0,
  salesCost: 0,
  expensesCost: 0,
  procurementCost: 0,
  stockValue: 0,
  grossProfit: 0,
  netProfit: 0,
  grossMargin: 0,
  netMargin: 0,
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

function revenueCostColor(label: string) {
  switch (label) {
    case 'Revenue':
      return 'revenue' as const
    case 'Sales Cost':
      return 'sales-cost' as const
    case 'Expenses':
      return 'expenses' as const
    case 'Profit':
      return 'profit' as const
    default:
      return 'stock' as const
  }
}

function costCompositionColor(id: string) {
  switch (id) {
    case 'procurement':
      return 'procurement' as const
    case 'salesCost':
      return 'sales-cost' as const
    case 'expenses':
      return 'expenses' as const
    default:
      return 'stock' as const
  }
}

function healthColor(label: string, netProfit: number) {
  if (label === 'Net Margin' && netProfit < 0) {
    return 'expenses' as const
  }

  return label === 'Stock Coverage' ? 'stock' as const : 'profit' as const
}

export function ReportsView() {
  const [period, setPeriod] = useState<ReportPeriod>('month')
  const [selectedDate, setSelectedDate] = useState(todayInputDate)
  const reportSummaryQuery = useReportSummaryQuery(period, period === 'date' ? selectedDate : undefined)
  const reportSummary = reportSummaryQuery.data
  const metrics = reportSummary?.metrics ?? defaultReportMetrics
  const grossProfit = metrics.grossProfit
  const netProfit = metrics.netProfit
  const profitTone = netProfit >= 0 ? 'green' as const : 'red' as const
  const profitLabel = netProfit >= 0 ? 'Profit' : 'Loss'
  const revenueCostBars = reportSummary?.revenueCostData.map((item) => ({
    ...item,
    color: revenueCostColor(item.label),
  })) ?? []
  const costBreakdown = reportSummary?.costBreakdown.map((item) => ({
    ...item,
    color: costCompositionColor(item.id),
  })) ?? []
  const totalCost = costBreakdown.reduce((sum, item) => sum + item.value, 0)
  const healthData = reportSummary?.healthData.map((item) => ({
    ...item,
    color: healthColor(item.label, netProfit),
  })) ?? []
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
          <HorizontalMetricChart data={revenueCostBars} valueFormatter={money} showEmptyBaseline />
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

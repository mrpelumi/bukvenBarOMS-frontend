'use client'

import { useState } from 'react'
import { Select } from '@base-ui/react/select'
import { ChartBar as BarChart3, CalendarDays, Check, ChevronDown, DollarSign, Plus, Search } from 'lucide-react'
import { PageHeader } from '@/components/ui/page-header'
import { Panel } from '@/components/ui/panel'
import { StatCard } from '@/components/ui/stat-card'
import { StatusBadge } from '@/components/ui/status-badge'
import { ActionButton } from '@/components/ui/action-button'
import { CompositionDonutChart, VerticalMetricChart } from '@/components/ui/nivo-charts'
import { recentSales } from '@/lib/data'

type TrendPeriod = '7-days' | '4-weeks' | '6-months'

const trendPeriods: Array<{
  value: TrendPeriod
  label: string
  bars: number[]
  labels: string[]
}> = [
  {
    value: '7-days',
    label: 'Last 7 days',
    bars: [52, 70, 62, 88, 76, 96, 68],
    labels: ['Aug 15', 'Aug 16', 'Aug 17', 'Aug 18', 'Aug 19', 'Aug 20', 'Aug 21'],
  },
  {
    value: '4-weeks',
    label: 'Last 4 weeks',
    bars: [58, 74, 66, 92],
    labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
  },
  {
    value: '6-months',
    label: 'Last 6 months',
    bars: [42, 55, 61, 73, 84, 96],
    labels: ['Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug'],
  },
]

function saleDateInputValue(date: string) {
  const [datePart] = date.split(' · ')
  const parsed = new Date(datePart)

  if (Number.isNaN(parsed.getTime())) {
    return ''
  }

  const month = String(parsed.getMonth() + 1).padStart(2, '0')
  const day = String(parsed.getDate()).padStart(2, '0')

  return `${parsed.getFullYear()}-${month}-${day}`
}

function money(value: number) {
  return `₦${value.toLocaleString()}M`
}

export function SalesView() {
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(1)
  const [trendPeriod, setTrendPeriod] = useState<TrendPeriod>('7-days')
  const [selectedDate, setSelectedDate] = useState('')
  const selectedTrend = trendPeriods.find((period) => period.value === trendPeriod) ?? trendPeriods[0]
  const salesTrendData = selectedTrend.labels.map((label, index) => ({
    label,
    value: selectedTrend.bars[index],
    color: index % 2 === 0 ? 'revenue' as const : 'stock' as const,
  }))
  const revenueMixData = [
    { id: 'spirits', label: 'Spirits', value: 48, color: 'spirits' as const },
    { id: 'champagne', label: 'Champagne', value: 29, color: 'champagne' as const },
    { id: 'wine', label: 'Wine & Cocktails', value: 23, color: 'wine' as const },
  ]
  const filtered = recentSales.filter((sale) =>
    `${sale.product} ${sale.venue} ${sale.id}`.toLowerCase().includes(query.toLowerCase()) &&
    (!selectedDate || saleDateInputValue(sale.date) === selectedDate)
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
        <StatCard title="Sales This Month" value="₦18.42M" detail="+12.8% vs last month" tone="amber" icon={DollarSign} trend="up" />
        <StatCard title="Sales This Week" value="₦4.86M" detail="+8.4% vs last week" tone="blue" icon={BarChart3} trend="up" />
        <StatCard title="Previous Day" value="₦1.24M" detail="-3.1% vs prior day" tone="red" icon={CalendarDays} trend="down" />
      </div>
      <div className="sales-trend-row">
        <Panel
          title="Sales Trend"
          selectChip={
            <Select.Root<TrendPeriod>
              value={trendPeriod}
              onValueChange={(value) => value && setTrendPeriod(value)}
              items={trendPeriods.map(({ value, label }) => ({ value, label }))}
            >
              <Select.Trigger className="select-chip trend-select-trigger" aria-label="Sales trend period">
                <Select.Value />
                <Select.Icon>
                  <ChevronDown />
                </Select.Icon>
              </Select.Trigger>
              <Select.Portal>
                <Select.Positioner sideOffset={6} align="end">
                  <Select.Popup className="select-popup">
                    <Select.List>
                      {trendPeriods.map((period) => (
                        <Select.Item className="select-item" key={period.value} value={period.value}>
                          <Select.ItemText>{period.label}</Select.ItemText>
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
          }
        >
          <VerticalMetricChart data={salesTrendData} valueFormatter={money} />
          <p className="card-explainer">Daily revenue movement helps managers spot momentum, dips, and strongest service days.</p>
        </Panel>
        <Panel title="Revenue Mix">
          <div className="sales-summary">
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
      >
        <div className="sales-table-toolbar">
          <label className="table-search">
            <Search />
            <input
              value={query}
              onChange={(e) => { setQuery(e.target.value); setPage(1) }}
              placeholder="Search transactions..."
            />
          </label>
          <div className="table-filters">
            <select>
              <option>All Statuses</option>
              <option>Completed</option>
              <option>Refunded</option>
            </select>
            <label className="date-picker-filter">
              <CalendarDays />
              <input
                aria-label="Filter transactions by date"
                type="date"
                value={selectedDate}
                onChange={(e) => { setSelectedDate(e.target.value); setPage(1) }}
              />
            </label>
          </div>
        </div>
        <div className="table-head recent-sales-head">
          <span>SALE ID</span>
          <span>PRODUCT</span>
          <span>VENUE</span>
          <span>DATE & TIME</span>
          <span>AMOUNT</span>
          <span>STATUS</span>
        </div>
        {filtered.map((sale) => (
          <div className="recent-sale-row" key={sale.id}>
            <span className="amber-text">{sale.id}</span>
            <strong>{sale.product}</strong>
            <span>{sale.venue}</span>
            <span>{sale.date}</span>
            <strong>{sale.amount}</strong>
            <StatusBadge>{sale.status}</StatusBadge>
          </div>
        ))}
        <div className="table-footer">
          Showing {filtered.length ? 1 : 0}–{filtered.length} of 128 transactions
          <span>
            <button disabled={page === 1} onClick={() => setPage(Math.max(1, page - 1))}>Prev</button>
            <button onClick={() => setPage(page + 1)}>Next</button>
          </span>
        </div>
      </Panel>
    </>
  )
}

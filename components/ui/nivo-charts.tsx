'use client'

import { ResponsiveBar } from '@nivo/bar'
import { ResponsivePie } from '@nivo/pie'
import { Progress, ProgressLabel, ProgressValue } from '@/components/ui/progress'

const chartColors = {
  revenue: '#2563eb',
  salesCost: '#64748b',
  'sales-cost': '#64748b',
  expenses: '#c93d44',
  profit: '#148557',
  procurement: '#d97706',
  stock: '#1d4ed8',
  spirits: '#2563eb',
  champagne: '#c93d44',
  wine: '#4338ca',
  mixers: '#036985',
}

const chartTheme = {
  fontFamily: 'Inter, system-ui, sans-serif',
  text: {
    fill: '#526070',
    fontSize: 12,
  },
  axis: {
    ticks: {
      line: {
        stroke: 'transparent',
      },
      text: {
        fill: '#627084',
        fontSize: 11,
        fontWeight: 600,
      },
    },
  },
  grid: {
    line: {
      stroke: '#dbe4ea',
      strokeDasharray: '4 6',
    },
  },
  legends: {
    text: {
      fill: '#526070',
      fontSize: 12,
      fontWeight: 700,
    },
  },
  tooltip: {
    container: {
      background: 'transparent',
      color: '#142033',
      border: 0,
      borderRadius: 0,
      boxShadow: 'none',
      fontSize: 12,
      fontWeight: 700,
      pointerEvents: 'none',
      padding: 0,
    },
  },
}

type TrendPoint = {
  label: string
  revenue: number
  salesCost: number
}

type MetricPoint = {
  label: string
  value: number
  color: keyof typeof chartColors
}

type CompositionPoint = {
  id: string
  label: string
  value: number
  color: keyof typeof chartColors
}

type ProfitHealthPoint = {
  label: string
  value: number
  color: keyof typeof chartColors
}

type ChartValueFormatter = (value: number) => string

function formatNumericValue(value: number | string, formatter?: ChartValueFormatter) {
  if (typeof value === 'number') {
    return formatter ? formatter(value) : value.toLocaleString()
  }

  return value
}

export function RevenueCostTrendChart({ data, valueFormatter }: { data: TrendPoint[], valueFormatter: ChartValueFormatter }) {
  return (
    <div className="nivo-chart-shell nivo-chart-shell-tall">
      <ResponsiveBar
        data={data}
        keys={['revenue', 'salesCost']}
        indexBy="label"
        groupMode="grouped"
        margin={{ top: 18, right: 18, bottom: 44, left: 54 }}
        padding={0.28}
        innerPadding={3}
        borderRadius={5}
        colors={({ id }) => chartColors[id as keyof typeof chartColors]}
        valueFormat={(value) => valueFormatter(value)}
        theme={chartTheme}
        enableLabel={false}
        enableGridX={false}
        axisTop={null}
        axisRight={null}
        axisBottom={{
          tickSize: 0,
          tickPadding: 12,
        }}
        axisLeft={{
          tickSize: 0,
          tickPadding: 10,
          format: (value) => valueFormatter(Number(value)),
        }}
        legends={[
          {
            dataFrom: 'keys',
            anchor: 'bottom-left',
            direction: 'row',
            translateY: 42,
            itemWidth: 96,
            itemHeight: 14,
            symbolSize: 9,
            symbolShape: 'square',
          },
        ]}
        tooltip={({ id, value, indexValue }) => (
          <div className="nivo-tooltip">
            <span>{indexValue}</span>
            <strong>{id === 'salesCost' ? 'Sales cost' : 'Revenue'}: {formatNumericValue(value, valueFormatter)}</strong>
          </div>
        )}
      />
    </div>
  )
}

export function HorizontalMetricChart({ data, valueFormatter }: { data: MetricPoint[], valueFormatter: ChartValueFormatter }) {
  return (
    <div className="nivo-chart-shell nivo-chart-shell-medium horizontal-metric-chart-shell">
      <ResponsiveBar
        data={data}
        keys={['value']}
        indexBy="label"
        layout="horizontal"
        margin={{ top: 18, right: 76, bottom: 34, left: 104 }}
        padding={0.42}
        borderRadius={8}
        colors={({ data }) => chartColors[(data as MetricPoint).color]}
        valueFormat={(value) => valueFormatter(value)}
        theme={chartTheme}
        enableGridX
        enableGridY={false}
        enableLabel
        label={(bar) => valueFormatter(Number(bar.value))}
        labelSkipWidth={46}
        labelTextColor="#ffffff"
        axisTop={null}
        axisRight={null}
        axisBottom={{
          tickSize: 0,
          tickPadding: 10,
          format: (value) => valueFormatter(Number(value)),
        }}
        axisLeft={{
          tickSize: 0,
          tickPadding: 12,
        }}
        tooltip={({ data }) => (
          <div className="nivo-tooltip">
            <span>{data.label}</span>
            <strong>{valueFormatter(data.value)}</strong>
          </div>
        )}
      />
    </div>
  )
}

export function VerticalMetricChart({ data, valueFormatter }: { data: MetricPoint[], valueFormatter: ChartValueFormatter }) {
  return (
    <div className="nivo-chart-shell nivo-chart-shell-tall">
      <ResponsiveBar
        data={data}
        keys={['value']}
        indexBy="label"
        margin={{ top: 18, right: 18, bottom: 44, left: 54 }}
        padding={0.34}
        borderRadius={6}
        colors={({ data }) => chartColors[(data as MetricPoint).color]}
        valueFormat={(value) => valueFormatter(value)}
        theme={chartTheme}
        enableGridX={false}
        enableLabel={false}
        axisTop={null}
        axisRight={null}
        axisBottom={{
          tickSize: 0,
          tickPadding: 12,
        }}
        axisLeft={{
          tickSize: 0,
          tickPadding: 10,
          format: (value) => valueFormatter(Number(value)),
        }}
        tooltip={({ data }) => (
          <div className="nivo-tooltip">
            <span>{data.label}</span>
            <strong>{valueFormatter(data.value)}</strong>
          </div>
        )}
      />
    </div>
  )
}

export function CompositionDonutChart({ data, valueFormatter }: { data: CompositionPoint[], valueFormatter: ChartValueFormatter }) {
  return (
    <div className="nivo-chart-shell nivo-chart-shell-donut">
      <ResponsivePie
        data={data}
        margin={{ top: 16, right: 16, bottom: 16, left: 16 }}
        innerRadius={0.62}
        padAngle={1}
        cornerRadius={4}
        activeOuterRadiusOffset={6}
        colors={({ data }) => chartColors[(data as CompositionPoint).color]}
        borderWidth={2}
        borderColor="#ffffff"
        theme={chartTheme}
        enableArcLabels={false}
        enableArcLinkLabels={false}
        tooltip={({ datum }) => (
          <div className="nivo-tooltip">
            <span>{datum.label}</span>
            <strong>{valueFormatter(datum.value)}</strong>
          </div>
        )}
      />
    </div>
  )
}

export function ProfitHealthChart({ data, valueFormatter }: { data: ProfitHealthPoint[], valueFormatter: ChartValueFormatter }) {
  return (
    <div className="profit-progress-stack">
      {data.map((item) => (
        <Progress
          key={item.label}
          value={Math.max(Math.min(item.value, 100), 0)}
          className="profit-progress"
          data-tone={item.color}
        >
          <ProgressLabel>{item.label}</ProgressLabel>
          <ProgressValue>{valueFormatter(item.value)}</ProgressValue>
        </Progress>
      ))}
    </div>
  )
}

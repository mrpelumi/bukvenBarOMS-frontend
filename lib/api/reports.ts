export type ReportPeriod = 'month' | 'six-months' | 'date' | 'year' | 'week'

export type ReportMetricsResponse = {
  revenue: number
  salesCost: number
  expensesCost: number
  procurementCost: number
  stockValue: number
  grossProfit: number
  netProfit: number
  grossMargin: number
  netMargin: number
}

export type ReportChartPointResponse = {
  label: string
  value: number
}

export type ReportCompositionPointResponse = {
  id: string
  label: string
  value: number
}

export type ReportSummaryResponse = {
  metrics: ReportMetricsResponse
  revenueCostData: ReportChartPointResponse[]
  costBreakdown: ReportCompositionPointResponse[]
  healthData: ReportChartPointResponse[]
}

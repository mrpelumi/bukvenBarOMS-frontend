export type DashboardPeriod = 'today' | 'week' | 'month' | 'custom'

export type DashboardMetricsResponse = {
  revenue: number
  salesCost: number
  grossProfit: number
  expenses: number
  netProfit: number
  netMargin: number
  stockValue: number
  procurementPending: number
  stockReceived: number
  stockSold: number
  stockAdjusted: number
}

export type DashboardTrendPointResponse = {
  label: string
  revenue: number
  salesCost: number
}

export type DashboardMetricPointResponse = {
  label: string
  value: number
}

export type DashboardInventoryHealthResponse = {
  stockAvailability: number
  reorderRisk: number
  procurementFulfillment: number
  availableStockItems: number
  totalStockItems: number
  reorderRiskItems: number
  receivedOrders: number
  totalOrders: number
}

export type DashboardActionRequiredResponse = {
  criticalStockItems: number
  pendingExpenseApprovals: number
  pendingProcurementOrders: number
}

export type DashboardRecentSaleResponse = {
  batchNumber: string
  itemCount: number
  createdAt: string
  totalAmount: number
  status: string
}

export type DashboardSummaryResponse = {
  metrics: DashboardMetricsResponse
  revenueCostTrendData: DashboardTrendPointResponse[]
  costBreakdown: DashboardMetricPointResponse[]
  inventoryMovementData: DashboardMetricPointResponse[]
  inventoryHealth: DashboardInventoryHealthResponse
  actionRequired: DashboardActionRequiredResponse
  recentSales: DashboardRecentSaleResponse[]
}

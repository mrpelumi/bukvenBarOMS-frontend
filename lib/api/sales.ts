export type CreateSalesBatchItemPayload = {
  productSku: string
  quantity: number
  unitPrice: number
}

export type CreateSalesBatchPaymentPayload = {
  method: string
  amount: number
}

export type CreateSalesBatchPayload = {
  items: CreateSalesBatchItemPayload[]
  payments: CreateSalesBatchPaymentPayload[]
  totalAmount: number
}

export type SalesBatchItemResponse = CreateSalesBatchItemPayload & {
  id: string
  productName: string
  lineTotal: number
}

export type SalesBatchPaymentResponse = CreateSalesBatchPaymentPayload & {
  id: string
}

export type SalesBatchResponse = {
  id: string
  batchNumber: string
  ownerId: string
  status: string
  items: SalesBatchItemResponse[]
  payments: SalesBatchPaymentResponse[]
  totalAmount: number
  createdAt?: string
  updatedAt?: string
}

export type SalesBatchesResponse = PaginatedResponse<SalesBatchResponse>

export type SalesPerformanceTrendPeriod = '7-days' | '4-weeks' | '6-months'

export type SalesKpiResponse = {
  key: string
  title: string
  amount: number
  detail: string
  trend: 'up' | 'down'
}

export type SalesTrendPointResponse = {
  label: string
  value: number
}

export type SalesRevenueMixResponse = {
  id: string
  label: string
  value: number
  amount: number
}

export type SalesPerformanceResponse = {
  kpis: SalesKpiResponse[]
  salesTrendData: SalesTrendPointResponse[]
  revenueMixData: SalesRevenueMixResponse[]
}
import type { PaginatedResponse } from '@/lib/api/pagination'

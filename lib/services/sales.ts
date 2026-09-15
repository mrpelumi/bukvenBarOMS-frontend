import { apiClient } from '@/lib/api/http-client'
import type {
  CreateSalesBatchPayload,
  SalesBatchesResponse,
  SalesBatchResponse,
  SalesPerformanceResponse,
  SalesPerformanceTrendPeriod,
} from '@/lib/api/sales'

const SALES_BATCHES_ENDPOINT = '/sales/batches'
const SALES_PERFORMANCE_ENDPOINT = '/sales/performance'

export async function getSalesPerformance(trendPeriod: SalesPerformanceTrendPeriod = '7-days') {
  const params = new URLSearchParams({ trendPeriod })
  const response = await apiClient.get<SalesPerformanceResponse>(
    `${SALES_PERFORMANCE_ENDPOINT}?${params.toString()}`,
  )

  return response.data
}

export async function getSalesBatches(page = 0) {
  const response = await apiClient.get<SalesBatchesResponse>(SALES_BATCHES_ENDPOINT, {
    params: { page },
  })

  return response.data
}

export async function getSalesBatch(identifier: string) {
  const decodedIdentifier = decodeURIComponent(identifier)
  let page = 0

  while (true) {
    const salesBatches = await getSalesBatches(page)
    const salesBatch = salesBatches.content.find(
      (batch) => batch.batchNumber === decodedIdentifier || batch.id === decodedIdentifier,
    )

    if (salesBatch) {
      return salesBatch
    }

    if (salesBatches.last) {
      break
    }

    page += 1
  }

  throw new Error('Sales batch not found')
}

export async function createSalesBatch(payload: CreateSalesBatchPayload) {
  const response = await apiClient.post<SalesBatchResponse>(SALES_BATCHES_ENDPOINT, payload)

  return response.data
}

import { apiClient } from '@/lib/api/http-client'
import type {
  CreateStockAdjustmentPayload,
  CreateStockAdjustmentResponse,
  CreateStockTransferPayload,
  CreateStockTransferResponse,
  InventoryOverviewMovementPeriod,
  InventoryOverviewResponse,
  StockItemsResponse,
  StockMovementsResponse,
} from '@/lib/api/inventory'

export async function getInventoryOverview(movementPeriod: InventoryOverviewMovementPeriod = '7-days') {
  const params = new URLSearchParams({ movementPeriod })
  const response = await apiClient.get<InventoryOverviewResponse>(
    `/inventory/overview?${params.toString()}`,
  )

  return response.data
}

export async function getStockItems(page = 0) {
  const response = await apiClient.get<StockItemsResponse>('/inventory', {
    params: { page },
  })

  return response.data
}

export async function getStockMovements(page = 0) {
  const response = await apiClient.get<StockMovementsResponse>('/inventory/movements', {
    params: { page },
  })

  return response.data
}

export async function createStockTransfer(payload: CreateStockTransferPayload) {
  const response = await apiClient.post<CreateStockTransferResponse>('/inventory/transfers', payload)

  return response.data
}

export async function createStockAdjustment(payload: CreateStockAdjustmentPayload) {
  const response = await apiClient.post<CreateStockAdjustmentResponse>('/inventory/adjustments', payload)

  return response.data
}

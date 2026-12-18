import type { PaginatedResponse } from '@/lib/api/pagination'
import { receivingLocationOptions } from '@/lib/api/procurement'

export const stockStatusOptions = ['Out of Stock', 'Critical', 'Low', 'In Stock'] as const
export const inventoryLocationOptions = receivingLocationOptions
export const stockMovementTypeOptions = [
  'Sale',
  'Purchase Receipt',
  'Transfer In',
  'Transfer Out',
  'Adjustment',
] as const
export const stockMovementDirectionOptions = ['In', 'Out'] as const

export type StockStatus = (typeof stockStatusOptions)[number]
export type InventoryLocation = (typeof inventoryLocationOptions)[number]
export type StockMovementType = (typeof stockMovementTypeOptions)[number]
export type StockMovementDirection = (typeof stockMovementDirectionOptions)[number]

export const stockMovementTypeStyles: Record<
  StockMovementType,
  { color: string, backgroundColor: string, borderColor: string }
> = {
  Sale: {
    color: '#a53036',
    backgroundColor: 'rgba(229, 72, 77, 0.12)',
    borderColor: 'rgba(229, 72, 77, 0.28)',
  },
  'Purchase Receipt': {
    color: '#0f6c47',
    backgroundColor: 'rgba(16, 185, 129, 0.12)',
    borderColor: 'rgba(16, 185, 129, 0.28)',
  },
  'Transfer In': {
    color: '#1d4ed8',
    backgroundColor: 'rgba(37, 99, 235, 0.12)',
    borderColor: 'rgba(37, 99, 235, 0.28)',
  },
  'Transfer Out': {
    color: '#8a5a00',
    backgroundColor: 'rgba(245, 158, 11, 0.12)',
    borderColor: 'rgba(245, 158, 11, 0.28)',
  },
  Adjustment: {
    color: '#526070',
    backgroundColor: 'rgba(98, 112, 132, 0.12)',
    borderColor: 'rgba(98, 112, 132, 0.28)',
  },
}

export const stockMovementDirectionStyles: Record<
  StockMovementDirection,
  { color: string, backgroundColor: string, borderColor: string }
> = {
  In: {
    color: '#0f6c47',
    backgroundColor: 'rgba(16, 185, 129, 0.12)',
    borderColor: 'rgba(16, 185, 129, 0.28)',
  },
  Out: {
    color: '#a53036',
    backgroundColor: 'rgba(229, 72, 77, 0.12)',
    borderColor: 'rgba(229, 72, 77, 0.28)',
  },
}

export type StockItemResponse = {
  id: string
  name: string
  sku: string
  category: string
  location: string
  onHand: number
  reserved: number
  available: number
  reorder: number
  status: StockStatus
  averageUnitCost: number | null
  lastUnitCost: number | null
  createdAt: string
  updatedAt: string
}

export type StockItemsResponse = PaginatedResponse<StockItemResponse>

export type StockMovementResponse = {
  id: string
  date: string
  product: string
  location: string
  type: StockMovementType
  direction: StockMovementDirection
  quantity: string
  reference: string
  ownerId: string
  reason: string
}

export type StockMovementsResponse = PaginatedResponse<StockMovementResponse>

export type InventoryOverviewMovementPeriod = '7-days' | '4-weeks' | '6-months'

export type InventoryKpiValuesResponse = {
  stockValue: number
  unitsOnHand: number
  lowStock: number
  outOfStock: number
  stockReceived: number
  stockIssued: number
}

export type InventoryChartPointResponse = {
  label: string
  value: number
}

export type InventoryOverviewResponse = {
  kpis: InventoryKpiValuesResponse
  stockMovementData: InventoryChartPointResponse[]
  topMovingProductData: InventoryChartPointResponse[]
}

export type CreateStockTransferPayload = {
  productSku: string
  fromLocation: InventoryLocation
  toLocation: InventoryLocation
  quantity: number
  notes?: string
}

export type CreateStockTransferResponse = StockMovementResponse[]

export type StockAdjustmentReason = 'Damage' | 'Loss' | 'Expiry' | 'Count Variance'

export type CreateStockAdjustmentPayload = {
  productSku: string
  location: InventoryLocation
  reason: StockAdjustmentReason
  quantity: number
  systemQuantity?: number
  actualQuantity?: number
  notes?: string
}

export type CreateStockAdjustmentResponse = StockMovementResponse

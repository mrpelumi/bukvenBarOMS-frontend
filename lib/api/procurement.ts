import type { PaginatedResponse } from '@/lib/api/pagination'

export const receivingLocationOptions = [
  'Cold Storage',
  'Main Bar',
  'Store',
  'Outdoor Bar',
  'Kitchen',
  'Off-site Warehouse',
] as const
export const purchaseNeedOptions = [
  'Stock replenishment',
  'New product',
  'Range expansion',
  'Event',
  'Promotion',
  'Urgent operational need',
  'Other',
] as const
export const pendingApprovalProcurementStatus = 'PENDING_APPROVAL'
export const approvedProcurementStatus = 'APPROVED'
export const declinedProcurementStatus = 'DECLINED'
export const receivedProcurementStatus = 'RECEIVED'
export const pendingApprovalProcurementStatusLabel = 'Pending Approval'
export const procurementStatusOptions = [
  {
    value: 'PENDING_APPROVAL',
    label: 'Pending Approval',
    color: '#8a5a00',
    backgroundColor: 'rgba(245, 158, 11, 0.12)',
    borderColor: 'rgba(245, 158, 11, 0.28)',
  },
  {
    value: 'APPROVED',
    label: 'Approved',
    color: '#0f6c47',
    backgroundColor: 'rgba(16, 185, 129, 0.12)',
    borderColor: 'rgba(16, 185, 129, 0.28)',
  },
  {
    value: 'DECLINED',
    label: 'Declined',
    color: '#a53036',
    backgroundColor: 'rgba(229, 72, 77, 0.12)',
    borderColor: 'rgba(229, 72, 77, 0.28)',
  },
  {
    value: 'PARTIALLY_RECEIVED',
    label: 'Partially Received',
    color: '#1d4ed8',
    backgroundColor: 'rgba(37, 99, 235, 0.12)',
    borderColor: 'rgba(37, 99, 235, 0.28)',
  },
  {
    value: 'RECEIVED',
    label: 'Received',
    color: '#0f6c47',
    backgroundColor: 'rgba(16, 185, 129, 0.12)',
    borderColor: 'rgba(16, 185, 129, 0.28)',
  },
  {
    value: 'CANCELLED',
    label: 'Cancelled',
    color: '#526070',
    backgroundColor: 'rgba(98, 112, 132, 0.12)',
    borderColor: 'rgba(98, 112, 132, 0.28)',
  },
] as const

export type ReceivingLocation = (typeof receivingLocationOptions)[number]
export type ProcurementStatus =
  | 'PENDING_APPROVAL'
  | 'APPROVED'
  | 'DECLINED'
  | 'PARTIALLY_RECEIVED'
  | 'RECEIVED'
  | 'CANCELLED'

export function getProcurementStatusOption(status: string) {
  const normalizedStatus = status.replaceAll(' ', '_').toUpperCase()

  return procurementStatusOptions.find((option) => option.value === normalizedStatus)
}

export type CreatePurchaseOrderLineItem = {
  productSku: string
  quantity: number
  unitCost: number
}

export type CreatePurchaseOrderPayload = {
  purchaseNeed: string
  supplier: string
  expectedDelivery: string
  receivingLocation: ReceivingLocation
  status: ProcurementStatus
  items: CreatePurchaseOrderLineItem[]
}

export type UpdatePurchaseOrderPayload = CreatePurchaseOrderPayload

export type UpdatePurchaseOrderStatusPayload = {
  status: Extract<ProcurementStatus, 'APPROVED' | 'DECLINED' | 'RECEIVED'>
}

export type PurchaseOrderResponse = {
  id: string
  ownerId: string
  purchaseNeed: string
  supplier: string
  expectedDelivery: string
  receivingLocation: ReceivingLocation
  items: CreatePurchaseOrderLineItem[]
  status: string
  createdAt: string
  updatedAt: string
}

export type ProcurementsResponse = PaginatedResponse<PurchaseOrderResponse>

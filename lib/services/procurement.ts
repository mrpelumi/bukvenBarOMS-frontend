import { apiClient } from '@/lib/api/http-client'
import {
  pendingApprovalProcurementStatus,
  type CreatePurchaseOrderPayload,
  type ProcurementStatus,
  type ProcurementsResponse,
  type PurchaseOrderResponse,
  type UpdatePurchaseOrderStatusPayload,
  type UpdatePurchaseOrderPayload,
} from '@/lib/api/procurement'

export async function createPurchaseOrder(payload: CreatePurchaseOrderPayload) {
  const response = await apiClient.post<PurchaseOrderResponse>('/procurement', payload)

  return response.data
}

export async function getProcurements(page = 0) {
  const response = await apiClient.get<ProcurementsResponse>('/procurement', {
    params: { page },
  })

  return response.data
}

export async function getProcurementByPurchaseOrderNumber(purchaseOrderNumber: string) {
  const response = await apiClient.get<PurchaseOrderResponse>(
    `/procurement/${encodeURIComponent(purchaseOrderNumber)}`,
  )

  return response.data
}

export async function getPendingApprovalProcurements(page = 0) {
  const response = await apiClient.get<ProcurementsResponse>('/procurement', {
    params: {
      status: pendingApprovalProcurementStatus,
      page,
    },
  })

  return response.data
}

export async function updatePurchaseOrderByNumber(
  purchaseOrderNumber: string,
  payload: UpdatePurchaseOrderPayload,
) {
  const response = await apiClient.patch<PurchaseOrderResponse>(
    `/procurement/${encodeURIComponent(purchaseOrderNumber)}`,
    payload,
  )

  return response.data
}

export async function updatePurchaseOrderStatusByNumber(
  purchaseOrderNumber: string,
  purchaseOrder: PurchaseOrderResponse,
  payload: UpdatePurchaseOrderStatusPayload,
) {
  const response = await apiClient.patch<PurchaseOrderResponse>(
    `/procurement/${encodeURIComponent(purchaseOrderNumber)}`,
    toStatusUpdatePayload(purchaseOrder, payload.status),
  )

  return response.data
}

function toStatusUpdatePayload(
  purchaseOrder: PurchaseOrderResponse,
  status: Extract<ProcurementStatus, 'APPROVED' | 'DECLINED' | 'RECEIVED'>,
): UpdatePurchaseOrderPayload {
  return {
    purchaseNeed: purchaseOrder.purchaseNeed,
    supplier: purchaseOrder.supplier,
    expectedDelivery: purchaseOrder.expectedDelivery,
    receivingLocation: purchaseOrder.receivingLocation,
    status,
    items: purchaseOrder.items,
  }
}

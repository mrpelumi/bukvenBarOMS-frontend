import { z } from 'zod'
import {
  pendingApprovalProcurementStatus,
  receivingLocationOptions,
  type CreatePurchaseOrderPayload,
  type PurchaseOrderResponse,
  type ReceivingLocation,
} from '@/lib/api/procurement'
import type { ProductResponse } from '@/lib/api/products'
import type { Order, ProcurementLineItem, ProcurementRequest } from '@/lib/types'

type PurchaseRecord = Order | ProcurementRequest | PurchaseOrderResponse

export const purchaseOrderSchema = z
  .object({
    purchaseNeed: z.string().trim().min(1, 'Select a purchase need.'),
    supplier: z.string().trim().min(2, 'Enter a supplier.').max(100, 'Supplier must be 100 characters or fewer.'),
    expectedDelivery: z
      .string()
      .min(1, 'Choose an expected delivery date.')
      .refine((value) => value >= todayInputValue(), 'Expected delivery cannot be before today.'),
    receivingLocation: z.string().min(1, 'Select a receiving location.'),
    items: z
      .array(
        z.object({
          rowId: z.number(),
          productSku: z.string().min(1, 'Select a product.'),
          quantity: z.coerce.number().int('Use whole numbers only.').min(1, 'Quantity must be at least 1.'),
          unitCost: z.coerce.number().positive('Unit cost must be greater than 0.'),
        }),
      )
      .min(1, 'Add at least one product.'),
  })
  .refine(
    (purchaseOrder) => {
      const productSkus = purchaseOrder.items.map((item) => item.productSku).filter(Boolean)

      return new Set(productSkus).size === productSkus.length
    },
    {
      message: 'Each product can only be selected once.',
      path: ['items'],
    },
  )

export type PurchaseOrderFormInput = z.input<typeof purchaseOrderSchema>
export type PurchaseOrderFormValues = z.output<typeof purchaseOrderSchema>
export type PurchaseOrderLineFormInput = PurchaseOrderFormInput['items'][number]

export function todayInputValue() {
  const today = new Date()
  const month = String(today.getMonth() + 1).padStart(2, '0')
  const day = String(today.getDate()).padStart(2, '0')

  return `${today.getFullYear()}-${month}-${day}`
}

export function nextPurchaseItem(rowId: number, product?: ProductResponse): PurchaseOrderLineFormInput {
  return {
    rowId,
    productSku: product?.sku ?? '',
    quantity: 1,
    unitCost: product?.costPrice ?? 0,
  }
}

export function getDefaultPurchaseOrderValues(
  existingRecord: PurchaseRecord | undefined,
  availableProducts: ProductResponse[],
): PurchaseOrderFormInput {
  const minimumDeliveryDate = todayInputValue()
  const existingDeliveryDate = existingRecord ? dateInputValue(existingRecord.expectedDelivery) : minimumDeliveryDate
  const receivingLocation = receivingLocationOptions.includes(existingRecord?.receivingLocation as ReceivingLocation)
    ? existingRecord?.receivingLocation as ReceivingLocation
    : 'Cold Storage'

  return {
    purchaseNeed: purchaseNeedFromRecord(existingRecord),
    supplier: existingRecord?.supplier ?? '',
    expectedDelivery: existingDeliveryDate < minimumDeliveryDate ? minimumDeliveryDate : existingDeliveryDate,
    receivingLocation,
    items: lineItemsFromRecord(existingRecord, availableProducts),
  }
}

export function toCreatePurchaseOrderPayload(purchaseOrder: PurchaseOrderFormValues): CreatePurchaseOrderPayload {
  return {
    purchaseNeed: purchaseOrder.purchaseNeed,
    supplier: purchaseOrder.supplier,
    expectedDelivery: purchaseOrder.expectedDelivery,
    receivingLocation: purchaseOrder.receivingLocation as ReceivingLocation,
    status: pendingApprovalProcurementStatus,
    items: purchaseOrder.items.map((item) => ({
      productSku: item.productSku,
      quantity: item.quantity,
      unitCost: item.unitCost,
    })),
  }
}

function parseAmount(value: string) {
  return Number(value.replace(/[^\d]/g, '')) || 0
}

function dateInputValue(value: string) {
  const [datePart] = value.split(' (')
  const parsed = new Date(datePart)

  if (Number.isNaN(parsed.getTime())) {
    return todayInputValue()
  }

  const month = String(parsed.getMonth() + 1).padStart(2, '0')
  const day = String(parsed.getDate()).padStart(2, '0')

  return `${parsed.getFullYear()}-${month}-${day}`
}

function productSkuFromLineItem(item: ProcurementLineItem, availableProducts: ProductResponse[]) {
  return availableProducts.find((product) => product.name === item.name)?.sku ?? ''
}

function purchaseNeedFromRecord(record: PurchaseRecord | undefined) {
  if (!record) {
    return ''
  }

  if ('purchaseNeed' in record) {
    return record.purchaseNeed
  }

  if ('title' in record) {
    return record.title
  }

  return ''
}

function lineItemsFromRecord(
  record: PurchaseRecord | undefined,
  availableProducts: ProductResponse[],
): PurchaseOrderLineFormInput[] {
  if (!record) {
    return [nextPurchaseItem(1)]
  }

  if (record.items.every((item) => 'productSku' in item)) {
    return record.items.map((item, index) => ({
      rowId: index + 1,
      productSku: item.productSku,
      quantity: item.quantity,
      unitCost: item.unitCost,
    }))
  }

  return record.items.map((item, index) => ({
    rowId: index + 1,
    productSku: productSkuFromLineItem(item, availableProducts),
    quantity: item.qty,
    unitCost: parseAmount(item.unitPrice),
  }))
}

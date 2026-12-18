import { z } from 'zod'
import {
  inventoryLocationOptions,
  type CreateStockAdjustmentPayload,
  type CreateStockTransferPayload,
  type InventoryLocation,
  type StockAdjustmentReason,
} from '@/lib/api/inventory'

export { inventoryLocationOptions }

export const stockAdjustmentReasonOptions = ['Damage', 'Loss', 'Expiry', 'Count Variance'] as const

export const createStockTransferSchema = z
  .object({
    productSku: z.string().trim().min(1, 'Select a product.'),
    fromLocation: z.enum(inventoryLocationOptions, {
      message: 'Select the source location.',
    }),
    toLocation: z.enum(inventoryLocationOptions, {
      message: 'Select the destination location.',
    }),
    quantity: z.coerce
      .number()
      .int('Use whole numbers only.')
      .positive('Enter a transfer quantity greater than 0.'),
    availableQuantity: z.coerce.number().int().min(0),
    notes: z.string().trim().max(100, 'Notes must be 100 characters or fewer.').optional(),
  })
  .refine((transfer) => transfer.fromLocation !== transfer.toLocation, {
    message: 'Source and destination must be different.',
    path: ['toLocation'],
  })
  .refine((transfer) => transfer.quantity <= transfer.availableQuantity, {
    message: 'Transfer quantity cannot be more than available stock.',
    path: ['quantity'],
  })

export type CreateStockTransferFormInput = z.input<typeof createStockTransferSchema>
export type CreateStockTransferFormValues = z.output<typeof createStockTransferSchema>

export function getDefaultStockTransferValues(): Partial<CreateStockTransferFormInput> {
  return {
    productSku: '',
    fromLocation: 'Cold Storage',
    toLocation: 'Main Bar',
    quantity: undefined,
    availableQuantity: 0,
    notes: '',
  }
}

export function toCreateStockTransferPayload(
  transfer: CreateStockTransferFormValues,
): CreateStockTransferPayload {
  return {
    productSku: transfer.productSku,
    fromLocation: transfer.fromLocation as InventoryLocation,
    toLocation: transfer.toLocation as InventoryLocation,
    quantity: transfer.quantity,
    notes: transfer.notes,
  }
}

export const createStockAdjustmentSchema = z
  .object({
    productSku: z.string().trim().min(1, 'Select a product.'),
    location: z.enum(inventoryLocationOptions, {
      message: 'Select the stock location.',
    }),
    reason: z.enum(stockAdjustmentReasonOptions, {
      message: 'Select an adjustment reason.',
    }),
    quantity: z.coerce.number().int('Use whole numbers only.').min(0),
    systemQuantity: z.coerce.number().int().min(0),
    actualQuantity: z.coerce.number().int('Use whole numbers only.').min(0, 'Actual quantity cannot be negative.'),
    availableQuantity: z.coerce.number().int().min(0),
    notes: z.string().trim().max(100, 'Notes must be 100 characters or fewer.').optional(),
  })
  .refine((adjustment) => (
    adjustment.reason === 'Count Variance' || adjustment.quantity > 0
  ), {
    message: 'Enter the number of bottles affected.',
    path: ['quantity'],
  })
  .refine((adjustment) => (
    adjustment.reason === 'Count Variance' || adjustment.quantity <= adjustment.availableQuantity
  ), {
    message: 'Adjusted quantity cannot be more than available stock.',
    path: ['quantity'],
  })
  .refine((adjustment) => (
    adjustment.reason !== 'Count Variance' || adjustment.actualQuantity !== adjustment.systemQuantity
  ), {
    message: 'Actual quantity must be different from system quantity.',
    path: ['actualQuantity'],
  })

export type CreateStockAdjustmentFormInput = z.input<typeof createStockAdjustmentSchema>
export type CreateStockAdjustmentFormValues = z.output<typeof createStockAdjustmentSchema>

export function getDefaultStockAdjustmentValues(): Partial<CreateStockAdjustmentFormInput> {
  return {
    productSku: '',
    location: 'Cold Storage',
    reason: 'Count Variance',
    quantity: 0,
    systemQuantity: 0,
    actualQuantity: 0,
    availableQuantity: 0,
    notes: '',
  }
}

export function toCreateStockAdjustmentPayload(
  adjustment: CreateStockAdjustmentFormValues,
): CreateStockAdjustmentPayload {
  const isCountVariance = adjustment.reason === 'Count Variance'

  return {
    productSku: adjustment.productSku,
    location: adjustment.location as InventoryLocation,
    reason: adjustment.reason as StockAdjustmentReason,
    quantity: isCountVariance
      ? Math.abs(adjustment.actualQuantity - adjustment.systemQuantity)
      : adjustment.quantity,
    systemQuantity: isCountVariance ? adjustment.systemQuantity : undefined,
    actualQuantity: isCountVariance ? adjustment.actualQuantity : undefined,
    notes: adjustment.notes,
  }
}

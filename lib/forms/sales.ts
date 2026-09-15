import { z } from 'zod'
import type { CreateSalesBatchPayload } from '@/lib/api/sales'

export const createSalesBatchSchema = z
  .object({
    items: z.array(
      z.object({
        productSku: z.string().trim().min(1, 'Product SKU is required.'),
        productName: z.string().trim().min(1, 'Product name is required.'),
        quantity: z.number().int('Use whole numbers only.').min(1, 'Quantity must be at least 1.'),
        availableQuantity: z.number().int().min(1),
        unitPrice: z.number().positive('Unit price must be greater than 0.'),
      }),
    ).min(1, 'Add at least one product to the batch.'),
    payments: z.array(
      z.object({
        method: z.string().trim().min(1, 'Payment method is required.'),
        amount: z.number().min(0, 'Payment amount cannot be negative.'),
      }),
    ).min(1),
    totalAmount: z.number().positive('Sales total must be greater than 0.'),
  })
  .superRefine((batch, context) => {
    batch.items.forEach((item, index) => {
      if (item.quantity > item.availableQuantity) {
        context.addIssue({
          code: 'custom',
          message: 'Quantity cannot be more than available stock.',
          path: ['items', index, 'quantity'],
        })
      }
    })

    const itemTotal = batch.items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0)
    const paymentTotal = batch.payments.reduce((sum, payment) => sum + payment.amount, 0)

    if (itemTotal !== batch.totalAmount) {
      context.addIssue({
        code: 'custom',
        message: 'Sales total does not match the batch items.',
        path: ['totalAmount'],
      })
    }

    if (paymentTotal !== batch.totalAmount) {
      context.addIssue({
        code: 'custom',
        message: 'Payment total must match the sales total.',
        path: ['payments'],
      })
    }
  })

export type CreateSalesBatchFormInput = z.input<typeof createSalesBatchSchema>
export type CreateSalesBatchFormValues = z.output<typeof createSalesBatchSchema>

export function getDefaultSalesBatchValues(paymentMethods: string[]): CreateSalesBatchFormInput {
  return {
    items: [],
    payments: paymentMethods.map((method) => ({
      method,
      amount: 0,
    })),
    totalAmount: 0,
  }
}

export function toCreateSalesBatchPayload(batch: CreateSalesBatchFormValues): CreateSalesBatchPayload {
  return {
    items: batch.items.map((item) => ({
      productSku: item.productSku,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
    })),
    payments: batch.payments
      .filter((payment) => payment.amount > 0)
      .map((payment) => ({
        method: payment.method,
        amount: payment.amount,
      })),
    totalAmount: batch.totalAmount,
  }
}

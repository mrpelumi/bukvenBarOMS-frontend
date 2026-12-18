import { z } from 'zod'
import {
  defaultProductImageUrl,
  type CreateProductPayload,
  type ProductCategory,
  type ProductUnitOfPrice,
} from '@/lib/api/products'
import { generateProductSku } from '@/lib/services/products'

export const newProductSchema = z
  .object({
    active: z.boolean(),
    name: z.string().trim().min(2, 'Enter a product name.'),
    sku: z.string().trim().min(1, 'SKU is required.'),
    description: z.string().trim().max(250, 'Description must be 250 characters or fewer.').optional(),
    category: z.string().min(1, 'Select a category.'),
    brand: z.string().trim().min(2, 'Enter a brand name.'),
    unit: z.string().min(1, 'Select a unit of measure.'),
    costPrice: z.coerce.number().positive('Enter a cost price greater than 0.'),
    sellingPrice: z.coerce.number().positive('Enter a selling price greater than 0.'),
    minStockLevel: z.coerce.number().int('Use whole numbers only.').min(0, 'Minimum stock cannot be negative.'),
    reorderLevel: z.coerce.number().int('Use whole numbers only.').min(0, 'Reorder level cannot be negative.'),
    maxStockLevel: z.coerce.number().int('Use whole numbers only.').min(1, 'Maximum stock must be at least 1.'),
  })
  .refine((product) => product.sellingPrice > product.costPrice, {
    message: 'Selling price should be higher than cost price.',
    path: ['sellingPrice'],
  })
  .refine((product) => product.reorderLevel >= product.minStockLevel, {
    message: 'Reorder level should be at least the minimum stock level.',
    path: ['reorderLevel'],
  })
  .refine((product) => product.maxStockLevel >= product.reorderLevel, {
    message: 'Maximum stock should be at least the reorder level.',
    path: ['maxStockLevel'],
  })

export type NewProductFormInput = z.input<typeof newProductSchema>
export type NewProductFormValues = z.output<typeof newProductSchema>

export function getDefaultProductValues(): Partial<NewProductFormInput> {
  return {
    active: true,
    name: '',
    sku: generateProductSku({}),
    description: '',
    category: '',
    brand: '',
    unit: '',
    minStockLevel: 5,
    reorderLevel: 10,
    maxStockLevel: 50,
  }
}

export function toCreateProductPayload(
  product: NewProductFormValues,
  productImageUrl = defaultProductImageUrl,
): CreateProductPayload {
  return {
    active: product.active,
    productImageUrl,
    name: product.name,
    sku: product.sku,
    description: product.description,
    category: product.category as ProductCategory,
    brand: product.brand,
    unitOfPrice: product.unit as ProductUnitOfPrice,
    costPrice: product.costPrice,
    sellingPrice: product.sellingPrice,
    minStockLevel: product.minStockLevel,
    reorderLevel: product.reorderLevel,
    maxStockLevel: product.maxStockLevel,
  }
}

export const productCategoryOptions = ['Beer', 'Champagne', 'Cocktails', 'Mixers', 'Spirits', 'Wine'] as const
export const productUnitOptions = ['Bottle (330ml)', 'Bottle (500ml)', 'Bottle (750ml)', 'Bottle (1L)', 'Can (330ml)'] as const
export const defaultProductImageUrl = '/placeholder.svg?height=240&width=240'

export type ProductCategory = (typeof productCategoryOptions)[number]
export type ProductUnitOfPrice = (typeof productUnitOptions)[number]

export type CreateProductPayload = {
  active: boolean
  productImageUrl: string
  name: string
  sku: string
  description?: string
  category: ProductCategory
  brand: string
  unitOfPrice: ProductUnitOfPrice
  costPrice: number
  sellingPrice: number
  minStockLevel: number
  reorderLevel: number
  maxStockLevel: number
}

export type UpdateProductPayload = Pick<
  CreateProductPayload,
  | 'active'
  | 'description'
  | 'brand'
  | 'costPrice'
  | 'sellingPrice'
  | 'minStockLevel'
  | 'reorderLevel'
  | 'maxStockLevel'
>

export type UpdateProductStatusPayload = Pick<CreateProductPayload, 'active'>

export type ProductResponse = CreateProductPayload & {
  id: string
  categoryColor: string
  createdAt: string
  updatedAt: string
}

export type ProductsResponse = PaginatedResponse<ProductResponse>
export type ProductListResponse = ProductResponse[]

export type GenerateProductSkuInput = {
  brand?: string
  category?: string
  unitOfPrice?: string
}
import type { PaginatedResponse } from '@/lib/api/pagination'

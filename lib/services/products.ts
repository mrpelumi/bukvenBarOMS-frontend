import { apiClient } from '@/lib/api/http-client'
import type {
  CreateProductPayload,
  GenerateProductSkuInput,
  ProductListResponse,
  ProductResponse,
  ProductUnitOfPriceOption,
  ProductsResponse,
  UpdateProductPayload,
  UpdateProductStatusPayload,
} from '@/lib/api/products'

function codePart(value: string | undefined, length: number) {
  const cleaned = (value ?? '').replace(/[^a-z0-9]/gi, '').toUpperCase()

  return cleaned.padEnd(length, 'X').slice(0, length)
}

function timeSuffix() {
  const timeParts = [
    Date.now().toString(36),
    typeof performance === 'undefined'
      ? ''
      : Math.floor(performance.now() * 1_000).toString(36),
  ]

  return timeParts.join('').toUpperCase()
}

export function generateProductSku({
  brand,
  category,
  unitOfPrice,
}: GenerateProductSkuInput) {
  const now = new Date()

  return [
    'PRD',
    now.getFullYear(),
    codePart(brand, 4),
    codePart(category, 4),
    codePart(unitOfPrice, 6),
    timeSuffix(),
  ].join('-')
}

export async function createProduct(payload: CreateProductPayload) {
  const response = await apiClient.post<ProductResponse>('/products', payload)

  return response.data
}

export async function getProducts(page = 0) {
  const response = await apiClient.get<ProductsResponse>('/products', {
    params: { page },
  })

  return response.data
}

export async function getProductUnitOfPriceOptions() {
  const response = await apiClient.get<ProductUnitOfPriceOption[]>('/products/unit-of-price')

  return response.data
}

export async function searchProductsByName(name: string) {
  const response = await apiClient.get<ProductsResponse>('/products', {
    params: { name },
  })

  return response.data.content as ProductListResponse
}

export async function getProductBySku(sku: string) {
  const response = await apiClient.get<ProductResponse>(`/products/${encodeURIComponent(sku)}`)

  return response.data
}

export async function updateProductBySku(sku: string, payload: UpdateProductPayload) {
  const response = await apiClient.patch<ProductResponse>(
    `/products/${encodeURIComponent(sku)}`,
    payload,
  )

  return response.data
}

export async function updateProductStatusBySku(sku: string, payload: UpdateProductStatusPayload) {
  const response = await apiClient.patch<ProductResponse>(
    `/products/${encodeURIComponent(sku)}`,
    payload,
  )

  return response.data
}

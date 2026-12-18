import { apiClient } from '@/lib/api/http-client'
import type {
  CategoryResponse,
  CreateCategoryPayload,
  UpdateCategoryPayload,
} from '@/lib/api/categories'
import { normalizeCategoryName } from '@/lib/api/categories'

function normalizeCategory(category: CategoryResponse): CategoryResponse {
  return {
    ...category,
    name: normalizeCategoryName(category.name),
    color: category.color.toUpperCase(),
  }
}

export async function getCategories() {
  const response = await apiClient.get<CategoryResponse[]>('/categories')
  return response.data.map(normalizeCategory)
}

export async function createCategory(payload: CreateCategoryPayload) {
  const response = await apiClient.post<CategoryResponse>('/categories', payload)
  return normalizeCategory(response.data)
}

export async function updateCategory(id: string, payload: UpdateCategoryPayload) {
  const response = await apiClient.patch<CategoryResponse>(
    `/categories/${encodeURIComponent(id)}`,
    payload,
  )
  return normalizeCategory(response.data)
}

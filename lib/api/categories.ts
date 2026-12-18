export type CategoryResponse = {
  id: string
  name: string
  color: string
  active: boolean
  productCount?: number
}

export type CreateCategoryPayload = {
  name: string
  color: string
}

export type UpdateCategoryPayload = {
  name: string
  color?: string
  active?: boolean
}

export function normalizeCategoryName(name: string) {
  return name.trim().toUpperCase()
}

export const categoryColorPalette = [
  { name: 'Blue', value: '#2563EB' },
  { name: 'Green', value: '#16A34A' },
  { name: 'Amber', value: '#D97706' },
  { name: 'Red', value: '#DC2626' },
  { name: 'Purple', value: '#7C3AED' },
  { name: 'Cyan', value: '#0891B2' },
] as const

export type CategoryColor = (typeof categoryColorPalette)[number]['value']

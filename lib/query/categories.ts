'use client'

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { CategoryResponse, CreateCategoryPayload, UpdateCategoryPayload } from '@/lib/api/categories'
import { createCategory, getCategories, updateCategory } from '@/lib/services/categories'

export const categoryQueryKeys = {
  all: ['categories'] as const,
  list: () => [...categoryQueryKeys.all, 'list'] as const,
}

export function useCategoriesQuery() {
  return useQuery({
    queryKey: categoryQueryKeys.list(),
    queryFn: getCategories,
    staleTime: 60 * 60 * 1000,
    gcTime: 60 * 60 * 1000,
  })
}

export function useCreateCategoryMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: CreateCategoryPayload) => createCategory(payload),
    onSuccess: async (category) => {
      await queryClient.invalidateQueries({ queryKey: categoryQueryKeys.all })
      queryClient.setQueryData<CategoryResponse[]>(categoryQueryKeys.list(), (categories) =>
        categories
          ? (categories.some((item) => item.id === category.id)
              ? categories.map((item) => item.id === category.id ? category : item)
              : [...categories, category]
            ).sort((left, right) => left.name.localeCompare(right.name))
          : categories,
      )
    },
  })
}

export function useUpdateCategoryMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateCategoryPayload }) =>
      updateCategory(id, payload),
    onSuccess: async (updatedCategory) => {
      await queryClient.invalidateQueries({ queryKey: categoryQueryKeys.all })
      queryClient.setQueryData<CategoryResponse[]>(categoryQueryKeys.list(), (categories) =>
        categories?.map((category) => category.id === updatedCategory.id ? updatedCategory : category),
      )
    },
  })
}

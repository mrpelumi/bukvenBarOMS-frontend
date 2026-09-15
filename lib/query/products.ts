'use client'

import {
  useMutation,
  useQuery,
  useQueryClient,
  type UseQueryOptions,
  type UseMutationOptions,
} from '@tanstack/react-query'
import type {
  CreateProductPayload,
  ProductListResponse,
  ProductResponse,
  ProductsResponse,
  UpdateProductPayload,
  UpdateProductStatusPayload,
} from '@/lib/api/products'
import {
  createProduct,
  getProductBySku,
  getProducts,
  searchProductsByName,
  updateProductBySku,
  updateProductStatusBySku,
} from '@/lib/services/products'

export const productQueryKeys = {
  all: ['products'] as const,
  lists: () => [...productQueryKeys.all, 'list'] as const,
  list: (page: number) => [...productQueryKeys.lists(), page] as const,
  search: (name: string) => [...productQueryKeys.all, 'search', name] as const,
  details: () => [...productQueryKeys.all, 'detail'] as const,
  detail: (sku: string) => [...productQueryKeys.details(), sku] as const,
}

type CreateProductMutationOptions = UseMutationOptions<
  ProductResponse,
  Error,
  CreateProductPayload
>

type UpdateProductMutationOptions = UseMutationOptions<
  ProductResponse,
  Error,
  UpdateProductPayload
>

type UpdateProductStatusVariables = UpdateProductStatusPayload & {
  sku: string
}

type UpdateProductStatusMutationOptions = UseMutationOptions<
  ProductResponse,
  Error,
  UpdateProductStatusVariables
>

type ProductsQueryOptions = Omit<
  UseQueryOptions<ProductsResponse, Error>,
  'queryKey' | 'queryFn'
>

type ProductSearchQueryOptions = Omit<
  UseQueryOptions<ProductListResponse, Error>,
  'queryKey' | 'queryFn'
>

type ProductQueryOptions = Omit<
  UseQueryOptions<ProductResponse, Error>,
  'queryKey' | 'queryFn'
>

export function useProductsQuery(page = 0, options?: ProductsQueryOptions) {
  return useQuery({
    queryKey: productQueryKeys.list(page),
    queryFn: () => getProducts(page),
    ...options,
  })
}

export function useProductSearchQuery(name: string, options?: ProductSearchQueryOptions) {
  const searchTerm = name.trim()

  return useQuery({
    queryKey: productQueryKeys.search(searchTerm),
    queryFn: () => searchProductsByName(searchTerm),
    enabled: searchTerm.length > 0,
    ...options,
  })
}

export function useProductQuery(sku: string, options?: ProductQueryOptions) {
  return useQuery({
    queryKey: productQueryKeys.detail(sku),
    queryFn: () => getProductBySku(sku),
    enabled: Boolean(sku),
    ...options,
  })
}

export function useCreateProductMutation(options?: CreateProductMutationOptions) {
  const queryClient = useQueryClient()

  return useMutation({
    ...options,
    mutationFn: createProduct,
    onSuccess: (product, variables, onMutateResult, context) => {
      queryClient.invalidateQueries({ queryKey: productQueryKeys.all })
      queryClient.setQueryData(productQueryKeys.detail(product.sku), product)
      options?.onSuccess?.(product, variables, onMutateResult, context)
    },
  })
}

export function useUpdateProductMutation(sku: string, options?: UpdateProductMutationOptions) {
  const queryClient = useQueryClient()

  return useMutation({
    ...options,
    mutationFn: (payload) => updateProductBySku(sku, payload),
    onSuccess: (product, variables, onMutateResult, context) => {
      queryClient.invalidateQueries({ queryKey: productQueryKeys.all })
      queryClient.setQueryData(productQueryKeys.detail(product.sku), product)
      options?.onSuccess?.(product, variables, onMutateResult, context)
    },
  })
}

export function useUpdateProductStatusMutation(options?: UpdateProductStatusMutationOptions) {
  const queryClient = useQueryClient()

  return useMutation({
    ...options,
    mutationFn: ({ sku, active }) => updateProductStatusBySku(sku, { active }),
    onSuccess: (product, variables, onMutateResult, context) => {
      queryClient.invalidateQueries({ queryKey: productQueryKeys.all })
      queryClient.setQueryData(productQueryKeys.detail(product.sku), product)
      options?.onSuccess?.(product, variables, onMutateResult, context)
    },
  })
}

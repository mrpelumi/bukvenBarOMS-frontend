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
  ProductUnitOfPriceOption,
  ProductsResponse,
  UpdateProductPayload,
  UpdateProductStatusPayload,
} from '@/lib/api/products'
import {
  createProduct,
  getProductBySku,
  getProducts,
  getProductUnitOfPriceOptions,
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
  unitOfPriceOptions: () => ['unit-of-price-options'] as const,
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
    staleTime: 60 * 60 * 1000,
    gcTime: 60 * 60 * 1000,
    ...options,
  })
}

export function useProductUnitOfPriceOptionsQuery() {
  return useQuery<ProductUnitOfPriceOption[], Error>({
    queryKey: productQueryKeys.unitOfPriceOptions(),
    queryFn: getProductUnitOfPriceOptions,
    staleTime: 60 * 60 * 1000,
    gcTime: 60 * 60 * 1000,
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
  const queryClient = useQueryClient()
  const cachedProductPage = queryClient
    .getQueriesData<ProductsResponse>({ queryKey: productQueryKeys.lists() })
    .find(([, page]) => page?.content.some((product) => product.sku === sku))

  return useQuery({
    queryKey: productQueryKeys.detail(sku),
    queryFn: () => getProductBySku(sku),
    enabled: Boolean(sku),
    initialData: cachedProductPage?.[1]?.content.find((product) => product.sku === sku),
    initialDataUpdatedAt: cachedProductPage
      ? queryClient.getQueryState(cachedProductPage[0])?.dataUpdatedAt
      : undefined,
    staleTime: 60 * 60 * 1000,
    gcTime: 60 * 60 * 1000,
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

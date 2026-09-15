'use client'

import {
  useMutation,
  useQuery,
  useQueryClient,
  type UseQueryOptions,
  type UseMutationOptions,
} from '@tanstack/react-query'
import { inventoryQueryKeys } from '@/lib/query/inventory'
import type {
  CreateSalesBatchPayload,
  SalesBatchesResponse,
  SalesBatchResponse,
  SalesPerformanceResponse,
  SalesPerformanceTrendPeriod,
} from '@/lib/api/sales'
import {
  createSalesBatch,
  getSalesBatch,
  getSalesBatches,
  getSalesPerformance,
} from '@/lib/services/sales'

export const salesQueryKeys = {
  all: ['sales'] as const,
  performance: (trendPeriod: SalesPerformanceTrendPeriod) => [
    ...salesQueryKeys.all,
    'performance',
    trendPeriod,
  ] as const,
  batches: () => [...salesQueryKeys.all, 'batches'] as const,
  batchPage: (page: number) => [...salesQueryKeys.batches(), page] as const,
  details: () => [...salesQueryKeys.all, 'detail'] as const,
  detail: (identifier: string) => [...salesQueryKeys.details(), identifier] as const,
}

type CreateSalesBatchMutationOptions = UseMutationOptions<
  SalesBatchResponse,
  Error,
  CreateSalesBatchPayload
>

type SalesBatchesQueryOptions = Omit<
  UseQueryOptions<SalesBatchesResponse, Error>,
  'queryKey' | 'queryFn'
>

type SalesBatchQueryOptions = Omit<
  UseQueryOptions<SalesBatchResponse, Error>,
  'queryKey' | 'queryFn'
>

type SalesPerformanceQueryOptions = Omit<
  UseQueryOptions<SalesPerformanceResponse, Error>,
  'queryKey' | 'queryFn'
>

export function useSalesPerformanceQuery(
  trendPeriod: SalesPerformanceTrendPeriod = '7-days',
  options?: SalesPerformanceQueryOptions,
) {
  return useQuery({
    queryKey: salesQueryKeys.performance(trendPeriod),
    queryFn: () => getSalesPerformance(trendPeriod),
    ...options,
  })
}

export function useSalesBatchesQuery(page = 0, options?: SalesBatchesQueryOptions) {
  return useQuery({
    queryKey: salesQueryKeys.batchPage(page),
    queryFn: () => getSalesBatches(page),
    ...options,
  })
}

export function useSalesBatchQuery(identifier: string, options?: SalesBatchQueryOptions) {
  return useQuery({
    queryKey: salesQueryKeys.detail(identifier),
    queryFn: () => getSalesBatch(identifier),
    enabled: Boolean(identifier),
    ...options,
  })
}

export function useCreateSalesBatchMutation(options?: CreateSalesBatchMutationOptions) {
  const queryClient = useQueryClient()

  return useMutation({
    ...options,
    mutationFn: createSalesBatch,
    onSuccess: async (salesBatch, variables, onMutateResult, context) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: salesQueryKeys.all }),
        queryClient.invalidateQueries({ queryKey: inventoryQueryKeys.all }),
      ])
      options?.onSuccess?.(salesBatch, variables, onMutateResult, context)
    },
  })
}

'use client'

import {
  useMutation,
  useQuery,
  useQueryClient,
  type UseMutationOptions,
  type UseQueryOptions,
} from '@tanstack/react-query'
import type {
  CreateStockAdjustmentPayload,
  CreateStockAdjustmentResponse,
  CreateStockTransferPayload,
  CreateStockTransferResponse,
  InventoryOverviewMovementPeriod,
  InventoryOverviewResponse,
  StockItemsResponse,
  StockMovementsResponse,
} from '@/lib/api/inventory'
import {
  createStockAdjustment,
  createStockTransfer,
  getInventoryOverview,
  getStockItems,
  getStockMovements,
} from '@/lib/services/inventory'

export const inventoryQueryKeys = {
  all: ['inventory'] as const,
  overview: (movementPeriod: InventoryOverviewMovementPeriod) => [
    ...inventoryQueryKeys.all,
    'overview',
    movementPeriod,
  ] as const,
  stockItems: (page: number) => [...inventoryQueryKeys.all, 'stock-items', page] as const,
  stockMovements: (page: number) => [...inventoryQueryKeys.all, 'stock-movements', page] as const,
}

type StockItemsQueryOptions = Omit<
  UseQueryOptions<StockItemsResponse, Error>,
  'queryKey' | 'queryFn'
>

type StockMovementsQueryOptions = Omit<
  UseQueryOptions<StockMovementsResponse, Error>,
  'queryKey' | 'queryFn'
>

type InventoryOverviewQueryOptions = Omit<
  UseQueryOptions<InventoryOverviewResponse, Error>,
  'queryKey' | 'queryFn'
>

type CreateStockTransferMutationOptions = UseMutationOptions<
  CreateStockTransferResponse,
  Error,
  CreateStockTransferPayload
>

type CreateStockAdjustmentMutationOptions = UseMutationOptions<
  CreateStockAdjustmentResponse,
  Error,
  CreateStockAdjustmentPayload
>

export function useStockItemsQuery(page = 0, options?: StockItemsQueryOptions) {
  return useQuery({
    queryKey: inventoryQueryKeys.stockItems(page),
    queryFn: () => getStockItems(page),
    ...options,
  })
}

export function useInventoryOverviewQuery(
  movementPeriod: InventoryOverviewMovementPeriod = '7-days',
  options?: InventoryOverviewQueryOptions,
) {
  return useQuery({
    queryKey: inventoryQueryKeys.overview(movementPeriod),
    queryFn: () => getInventoryOverview(movementPeriod),
    ...options,
  })
}

export function useStockMovementsQuery(page = 0, options?: StockMovementsQueryOptions) {
  return useQuery({
    queryKey: inventoryQueryKeys.stockMovements(page),
    queryFn: () => getStockMovements(page),
    ...options,
  })
}

export function useCreateStockTransferMutation(options?: CreateStockTransferMutationOptions) {
  const queryClient = useQueryClient()

  return useMutation({
    ...options,
    mutationFn: createStockTransfer,
    onSuccess: (stockMovements, variables, onMutateResult, context) => {
      queryClient.invalidateQueries({ queryKey: inventoryQueryKeys.all })
      options?.onSuccess?.(stockMovements, variables, onMutateResult, context)
    },
  })
}

export function useCreateStockAdjustmentMutation(options?: CreateStockAdjustmentMutationOptions) {
  const queryClient = useQueryClient()

  return useMutation({
    ...options,
    mutationFn: createStockAdjustment,
    onSuccess: (stockMovement, variables, onMutateResult, context) => {
      queryClient.invalidateQueries({ queryKey: inventoryQueryKeys.all })
      options?.onSuccess?.(stockMovement, variables, onMutateResult, context)
    },
  })
}

'use client'

import {
  useQuery,
  useMutation,
  useQueryClient,
  type UseQueryOptions,
  type UseMutationOptions,
} from '@tanstack/react-query'
import type {
  CreatePurchaseOrderPayload,
  ProcurementsResponse,
  PurchaseOrderResponse,
  UpdatePurchaseOrderStatusPayload,
  UpdatePurchaseOrderPayload,
} from '@/lib/api/procurement'
import {
  createPurchaseOrder,
  getPendingApprovalProcurements,
  getProcurementByPurchaseOrderNumber,
  getProcurements,
  updatePurchaseOrderByNumber,
  updatePurchaseOrderStatusByNumber,
} from '@/lib/services/procurement'

export const procurementQueryKeys = {
  all: ['procurement'] as const,
  lists: () => [...procurementQueryKeys.all, 'list'] as const,
  list: (page: number) => [...procurementQueryKeys.lists(), page] as const,
  pendingApproval: (page: number) => [...procurementQueryKeys.lists(), 'pending-approval', page] as const,
  details: () => [...procurementQueryKeys.all, 'detail'] as const,
  detail: (purchaseOrderNumber: string) => [...procurementQueryKeys.details(), purchaseOrderNumber] as const,
}

type CreatePurchaseOrderMutationOptions = UseMutationOptions<
  PurchaseOrderResponse,
  Error,
  CreatePurchaseOrderPayload
>

type UpdatePurchaseOrderMutationOptions = UseMutationOptions<
  PurchaseOrderResponse,
  Error,
  UpdatePurchaseOrderPayload
>

type UpdatePurchaseOrderStatusVariables = UpdatePurchaseOrderStatusPayload & {
  purchaseOrderNumber: string
  purchaseOrder: PurchaseOrderResponse
}

type UpdatePurchaseOrderStatusMutationOptions = UseMutationOptions<
  PurchaseOrderResponse,
  Error,
  UpdatePurchaseOrderStatusVariables
>

type ProcurementsQueryOptions = Omit<
  UseQueryOptions<ProcurementsResponse, Error>,
  'queryKey' | 'queryFn'
>

type ProcurementQueryOptions = Omit<
  UseQueryOptions<PurchaseOrderResponse, Error>,
  'queryKey' | 'queryFn'
>

export function useProcurementsQuery(page = 0, options?: ProcurementsQueryOptions) {
  return useQuery({
    queryKey: procurementQueryKeys.list(page),
    queryFn: () => getProcurements(page),
    ...options,
  })
}

export function useProcurementQuery(purchaseOrderNumber: string, options?: ProcurementQueryOptions) {
  return useQuery({
    queryKey: procurementQueryKeys.detail(purchaseOrderNumber),
    queryFn: () => getProcurementByPurchaseOrderNumber(purchaseOrderNumber),
    enabled: Boolean(purchaseOrderNumber),
    ...options,
  })
}

export function usePendingApprovalProcurementsQuery(page = 0, options?: ProcurementsQueryOptions) {
  return useQuery({
    queryKey: procurementQueryKeys.pendingApproval(page),
    queryFn: () => getPendingApprovalProcurements(page),
    ...options,
  })
}

export function useCreatePurchaseOrderMutation(options?: CreatePurchaseOrderMutationOptions) {
  const queryClient = useQueryClient()

  return useMutation({
    ...options,
    mutationFn: createPurchaseOrder,
    onSuccess: (purchaseOrder, variables, onMutateResult, context) => {
      queryClient.invalidateQueries({ queryKey: procurementQueryKeys.all })
      queryClient.setQueryData(procurementQueryKeys.detail(purchaseOrder.id), purchaseOrder)
      options?.onSuccess?.(purchaseOrder, variables, onMutateResult, context)
    },
  })
}

export function useUpdatePurchaseOrderMutation(
  purchaseOrderNumber: string,
  options?: UpdatePurchaseOrderMutationOptions,
) {
  const queryClient = useQueryClient()

  return useMutation({
    ...options,
    mutationFn: (payload) => updatePurchaseOrderByNumber(purchaseOrderNumber, payload),
    onSuccess: (purchaseOrder, variables, onMutateResult, context) => {
      queryClient.invalidateQueries({ queryKey: procurementQueryKeys.all })
      queryClient.setQueryData(procurementQueryKeys.detail(purchaseOrder.id), purchaseOrder)
      options?.onSuccess?.(purchaseOrder, variables, onMutateResult, context)
    },
  })
}

export function useUpdatePurchaseOrderStatusMutation(options?: UpdatePurchaseOrderStatusMutationOptions) {
  const queryClient = useQueryClient()

  return useMutation({
    ...options,
    mutationFn: ({ purchaseOrderNumber, purchaseOrder, status }) =>
      updatePurchaseOrderStatusByNumber(purchaseOrderNumber, purchaseOrder, { status }),
    onSuccess: async (purchaseOrder, variables, onMutateResult, context) => {
      await queryClient.invalidateQueries({ queryKey: procurementQueryKeys.all })
      queryClient.setQueryData(procurementQueryKeys.detail(purchaseOrder.id), purchaseOrder)
      options?.onSuccess?.(purchaseOrder, variables, onMutateResult, context)
    },
  })
}

'use client'

import {
  useMutation,
  useQuery,
  useQueryClient,
  type UseMutationOptions,
  type UseQueryOptions,
} from '@tanstack/react-query'
import type {
  CreateExpensePayload,
  ExpenseKpiValuesResponse,
  ExpenseResponse,
  ExpensesResponse,
  UpdateExpenseStatusPayload,
} from '@/lib/api/expenses'
import {
  createExpense,
  getExpenseByNumber,
  getExpenseKpis,
  getExpenses,
  updateExpenseStatusByNumber,
} from '@/lib/services/expenses'

export const expenseQueryKeys = {
  all: ['expenses'] as const,
  lists: () => [...expenseQueryKeys.all, 'list'] as const,
  list: (page: number) => [...expenseQueryKeys.lists(), page] as const,
  kpis: () => [...expenseQueryKeys.all, 'kpis'] as const,
  details: () => [...expenseQueryKeys.all, 'detail'] as const,
  detail: (expenseNumber: string) => [...expenseQueryKeys.details(), expenseNumber] as const,
}

type ExpensesQueryOptions = Omit<
  UseQueryOptions<ExpensesResponse, Error>,
  'queryKey' | 'queryFn'
>

type ExpenseQueryOptions = Omit<
  UseQueryOptions<ExpenseResponse, Error>,
  'queryKey' | 'queryFn'
>

type ExpenseKpisQueryOptions = Omit<
  UseQueryOptions<ExpenseKpiValuesResponse, Error>,
  'queryKey' | 'queryFn'
>

type CreateExpenseMutationOptions = UseMutationOptions<
  ExpenseResponse,
  Error,
  CreateExpensePayload
>

type UpdateExpenseStatusVariables = UpdateExpenseStatusPayload & {
  expenseNumber: string
}

type UpdateExpenseStatusMutationOptions = UseMutationOptions<
  ExpenseResponse,
  Error,
  UpdateExpenseStatusVariables
>

export function useExpensesQuery(page = 0, options?: ExpensesQueryOptions) {
  return useQuery({
    queryKey: expenseQueryKeys.list(page),
    queryFn: () => getExpenses(page),
    ...options,
  })
}

export function useExpenseKpisQuery(options?: ExpenseKpisQueryOptions) {
  return useQuery({
    queryKey: expenseQueryKeys.kpis(),
    queryFn: getExpenseKpis,
    ...options,
  })
}

export function useExpenseQuery(expenseNumber: string, options?: ExpenseQueryOptions) {
  return useQuery({
    queryKey: expenseQueryKeys.detail(expenseNumber),
    queryFn: () => getExpenseByNumber(expenseNumber),
    enabled: Boolean(expenseNumber),
    ...options,
  })
}

export function useCreateExpenseMutation(options?: CreateExpenseMutationOptions) {
  const queryClient = useQueryClient()

  return useMutation({
    ...options,
    mutationFn: createExpense,
    onSuccess: (expense, variables, onMutateResult, context) => {
      queryClient.invalidateQueries({ queryKey: expenseQueryKeys.all })
      queryClient.setQueryData(expenseQueryKeys.detail(expense.expenseNumber), expense)
      options?.onSuccess?.(expense, variables, onMutateResult, context)
    },
  })
}

export function useUpdateExpenseStatusMutation(options?: UpdateExpenseStatusMutationOptions) {
  const queryClient = useQueryClient()

  return useMutation({
    ...options,
    mutationFn: ({ expenseNumber, status }) => updateExpenseStatusByNumber(expenseNumber, { status }),
    onSuccess: (expense, variables, onMutateResult, context) => {
      queryClient.invalidateQueries({ queryKey: expenseQueryKeys.all })
      queryClient.setQueryData(expenseQueryKeys.detail(expense.expenseNumber), expense)
      options?.onSuccess?.(expense, variables, onMutateResult, context)
    },
  })
}

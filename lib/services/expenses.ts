import { apiClient } from '@/lib/api/http-client'
import type {
  CreateExpensePayload,
  ExpenseKpiValuesResponse,
  ExpenseResponse,
  ExpensesResponse,
  UpdateExpenseStatusPayload,
} from '@/lib/api/expenses'

const EXPENSES_ENDPOINT = '/expenses'

export async function getExpenses(page = 0) {
  const response = await apiClient.get<ExpensesResponse>(EXPENSES_ENDPOINT, {
    params: { page },
  })

  return response.data
}

export async function getExpenseKpis() {
  const response = await apiClient.get<ExpenseKpiValuesResponse>(`${EXPENSES_ENDPOINT}/kpis`)

  return response.data
}

export async function getExpenseByNumber(expenseNumber: string) {
  const response = await apiClient.get<ExpenseResponse>(
    `${EXPENSES_ENDPOINT}/${encodeURIComponent(expenseNumber)}`,
  )

  return response.data
}

export async function createExpense(payload: CreateExpensePayload) {
  const response = await apiClient.post<ExpenseResponse>(EXPENSES_ENDPOINT, payload)

  return response.data
}

export async function updateExpenseStatusByNumber(expenseNumber: string, payload: UpdateExpenseStatusPayload) {
  const response = await apiClient.patch<ExpenseResponse>(
    `${EXPENSES_ENDPOINT}/${encodeURIComponent(expenseNumber)}/status`,
    payload,
  )

  return response.data
}

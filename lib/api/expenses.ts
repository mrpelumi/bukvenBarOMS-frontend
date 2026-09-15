import type { PaginatedResponse } from '@/lib/api/pagination'

export const expenseCategoryOptions = [
  'Operations',
  'Utilities',
  'Repairs',
  'Marketing',
  'Staff Welfare',
  'Logistics',
  'Others',
] as const

export const expenseStatusOptions = [
  { value: 'DRAFT', label: 'Draft' },
  { value: 'APPROVED', label: 'Approved' },
  { value: 'REJECTED', label: 'Rejected' },
  { value: 'PAID', label: 'Paid' },
  { value: 'CANCELLED', label: 'Cancelled' },
] as const

export type ExpenseCategory = (typeof expenseCategoryOptions)[number]
export type ExpenseStatus = (typeof expenseStatusOptions)[number]['value']

export type CreateExpensePayload = {
  category: ExpenseCategory
  expenseDate: string
  requester: string
  amount: number
  description: string
  status: ExpenseStatus
}

export type UpdateExpenseStatusPayload = {
  status: ExpenseStatus
}

export type ExpenseResponse = CreateExpensePayload & {
  id: string
  expenseNumber: string
  createdAt: string
  updatedAt: string
}

export type ExpensesResponse = PaginatedResponse<ExpenseResponse>

export type ExpenseKpiValuesResponse = {
  expensesThisMonth: number
  pendingApproval: number
  pendingApprovalCount: number
  paidExpenses: number
  cashExpenses: number
}

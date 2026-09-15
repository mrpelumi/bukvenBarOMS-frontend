import { z } from 'zod'
import {
  expenseCategoryOptions,
  expenseStatusOptions,
  type CreateExpensePayload,
  type ExpenseCategory,
  type ExpenseStatus,
} from '@/lib/api/expenses'

const expenseStatuses = expenseStatusOptions.map((status) => status.value) as [ExpenseStatus, ...ExpenseStatus[]]

export const createExpenseSchema = z.object({
  category: z.string().refine(
    (category): category is ExpenseCategory => expenseCategoryOptions.includes(category as ExpenseCategory),
    'Select a category.',
  ),
  expenseDate: z.string().trim().min(1, 'Select an expense date.'),
  requester: z.string().trim().min(2, 'Enter the requester name.'),
  amount: z.coerce.number().positive('Enter an amount greater than 0.'),
  description: z.string().trim().min(3, 'Enter an expense description.'),
  status: z.enum(expenseStatuses, {
    message: 'Select a status.',
  }),
})

export type CreateExpenseFormInput = z.input<typeof createExpenseSchema>
export type CreateExpenseFormValues = z.output<typeof createExpenseSchema>

export function getDefaultExpenseValues(): CreateExpenseFormInput {
  return {
    category: 'Operations',
    expenseDate: new Date().toISOString().slice(0, 10),
    requester: '',
    amount: 0,
    description: '',
    status: 'DRAFT',
  }
}

export function toCreateExpensePayload(expense: CreateExpenseFormValues): CreateExpensePayload {
  return {
    category: expense.category,
    expenseDate: expense.expenseDate,
    requester: expense.requester,
    amount: expense.amount,
    description: expense.description,
    status: expense.status,
  }
}

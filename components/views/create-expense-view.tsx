'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useMemo } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { ArrowLeft, Check } from 'lucide-react'
import { PageHeader } from '@/components/ui/page-header'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  expenseCategoryOptions,
} from '@/lib/api/expenses'
import {
  createExpenseSchema,
  getDefaultExpenseValues,
  toCreateExpensePayload,
  type CreateExpenseFormInput,
  type CreateExpenseFormValues,
} from '@/lib/forms/expenses'
import { useCreateExpenseMutation } from '@/lib/query/expenses'

function FieldError({ message }: { message?: string }) {
  if (!message) {
    return null
  }

  return <small className="field-error">{message}</small>
}

export function CreateExpenseView() {
  const router = useRouter()
  const defaultExpenseValues = useMemo(() => getDefaultExpenseValues(), [])
  const {
    control,
    register,
    handleSubmit,
    reset,
    formState: { errors, isValid },
  } = useForm<CreateExpenseFormInput, unknown, CreateExpenseFormValues>({
    resolver: zodResolver(createExpenseSchema),
    defaultValues: defaultExpenseValues,
    mode: 'onChange',
  })

  const createExpenseMutation = useCreateExpenseMutation({
    onSuccess: () => {
      reset(getDefaultExpenseValues())
    },
  })
  const onSubmit = handleSubmit((values) => createExpenseMutation.mutate(toCreateExpensePayload(values)))

  function confirmExpenseCreated() {
    createExpenseMutation.reset()
    router.push('/expenses')
  }

  return (
    <>
      <Link className="icon-button page-back-button" href="/expenses" aria-label="Back to expenses">
        <ArrowLeft />
      </Link>
      <PageHeader
        eyebrow="Finance Control"
        title="Create Expense"
        description="Submit an operational expense and assign its current processing status."
        action={<span className="shift-chip"><i /> Draft</span>}
      />
      <form className="panel new-product-form" onSubmit={onSubmit} noValidate>
        <div className="new-product-columns">
          <div>
            <h2>Expense Details</h2>
            <label data-invalid={errors.category ? true : undefined}>
              CATEGORY *
              <Controller
                name="category"
                control={control}
                render={({ field }) => (
                  <Select value={field.value || null} onValueChange={(value) => field.onChange(value ?? '')}>
                    <SelectTrigger aria-invalid={!!errors.category} onBlur={field.onBlur}>
                      <SelectValue placeholder="Select a category" />
                    </SelectTrigger>
                    <SelectContent>
                      {expenseCategoryOptions.map((option) => (
                        <SelectItem key={option} value={option}>
                          {option}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
              <FieldError message={errors.category?.message} />
            </label>
            <label data-invalid={errors.description ? true : undefined}>
              DESCRIPTION *
              <input
                placeholder="e.g. Ice blocks and bar consumables"
                aria-invalid={!!errors.description}
                {...register('description')}
              />
              <FieldError message={errors.description?.message} />
            </label>
            <label data-invalid={errors.requester ? true : undefined}>
              REQUESTER *
              <input
                placeholder="e.g. Bar Manager"
                aria-invalid={!!errors.requester}
                {...register('requester')}
              />
              <FieldError message={errors.requester?.message} />
            </label>
          </div>
          <div>
            <h2>Amount</h2>
            <div className="two-fields">
              <label data-invalid={errors.expenseDate ? true : undefined}>
                EXPENSE DATE *
                <input type="date" aria-invalid={!!errors.expenseDate} {...register('expenseDate')} />
                <FieldError message={errors.expenseDate?.message} />
              </label>
              <label data-invalid={errors.amount ? true : undefined}>
                AMOUNT *
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="NGN 0.00"
                  aria-invalid={!!errors.amount}
                  {...register('amount')}
                />
                <FieldError message={errors.amount?.message} />
              </label>
            </div>
          </div>
        </div>
        <div className="form-actions">
          <Link className="action-button secondary" href="/expenses">
            Cancel
          </Link>
          <button className="action-button" type="submit" disabled={!isValid || createExpenseMutation.isPending}>
            <Check /> {createExpenseMutation.isPending ? 'Creating...' : 'Create Expense'}
          </button>
        </div>
      </form>
      {createExpenseMutation.isSuccess && (
        <div className="modal-backdrop" role="presentation">
          <div className="success-modal" role="dialog" aria-modal="true" aria-labelledby="expense-success-title">
            <div className="success-icon">✓</div>
            <h2 id="expense-success-title">Expense Created Successfully</h2>
            <p>The expense has been recorded and is ready for review.</p>
            <button className="action-button" type="button" onClick={confirmExpenseCreated}>
              OK
            </button>
          </div>
        </div>
      )}
      {createExpenseMutation.isError && (
        <div className="modal-backdrop" role="presentation">
          <div className="success-modal" role="dialog" aria-modal="true" aria-labelledby="expense-failure-title">
            <div className="failure-icon">X</div>
            <h2 id="expense-failure-title">Expense Could Not Be Created</h2>
            <p>Please check your connection or backend service, then try creating the expense again.</p>
            <button className="action-button" type="button" onClick={() => createExpenseMutation.reset()}>
              OK
            </button>
          </div>
        </div>
      )}
    </>
  )
}

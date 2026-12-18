'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useMemo, useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { Check, PackageCheck, Repeat2, SlidersHorizontal } from 'lucide-react'
import { Panel } from '@/components/ui/panel'
import { StatusBadge } from '@/components/ui/status-badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  createStockAdjustmentSchema,
  createStockTransferSchema,
  getDefaultStockAdjustmentValues,
  getDefaultStockTransferValues,
  inventoryLocationOptions,
  stockAdjustmentReasonOptions,
  toCreateStockAdjustmentPayload,
  toCreateStockTransferPayload,
  type CreateStockAdjustmentFormInput,
  type CreateStockAdjustmentFormValues,
  type CreateStockTransferFormInput,
  type CreateStockTransferFormValues,
} from '@/lib/forms/inventory'
import {
  useCreateStockAdjustmentMutation,
  useCreateStockTransferMutation,
  useStockItemsQuery,
} from '@/lib/query/inventory'
import { useProductsQuery } from '@/lib/query/products'

type Mode = 'transfer' | 'adjustment'

const pageConfig = {
  transfer: {
    eyebrow: 'Inventory Transfer',
    title: 'Create Transfer',
    description: 'Move stock between Cold Storage and Main Bar with a traceable source and destination.',
    icon: Repeat2,
    submitLabel: 'Create Transfer',
  },
  adjustment: {
    eyebrow: 'Inventory Adjustment',
    title: 'Create Adjustment',
    description: 'Submit a controlled correction for damage, loss, expiry, or count variance.',
    icon: SlidersHorizontal,
    submitLabel: 'Create Adjustment',
  },
}

function FieldError({ message }: { message?: string }) {
  if (!message) {
    return null
  }

  return <small className="field-error">{message}</small>
}

export function InventoryMovementFormView({ mode }: { mode: Mode }) {
  const config = pageConfig[mode]
  const Icon = config.icon
  const productsQuery = useProductsQuery()
  const stockItemsQuery = useStockItemsQuery()
  const stockItems = stockItemsQuery.data?.content ?? []
  const activeProducts = useMemo(
    () => (productsQuery.data?.content ?? []).filter((product) => product.active),
    [productsQuery.data],
  )
  const productOptions = useMemo(
    () => activeProducts.map((product) => ({
      value: product.sku,
      label: product.name,
    })),
    [activeProducts],
  )
  const [successMessage, setSuccessMessage] = useState('')
  const [failureMessage, setFailureMessage] = useState('')
  const defaultTransferValues = useMemo(() => getDefaultStockTransferValues(), [])
  const defaultAdjustmentValues = useMemo(() => getDefaultStockAdjustmentValues(), [])
  const transferForm = useForm<CreateStockTransferFormInput, unknown, CreateStockTransferFormValues>({
    resolver: zodResolver(createStockTransferSchema),
    defaultValues: defaultTransferValues,
    mode: 'onChange',
  })
  const adjustmentForm = useForm<CreateStockAdjustmentFormInput, unknown, CreateStockAdjustmentFormValues>({
    resolver: zodResolver(createStockAdjustmentSchema),
    defaultValues: defaultAdjustmentValues,
    mode: 'onChange',
  })
  const transferProductSku = transferForm.watch('productSku')
  const transferFromLocation = transferForm.watch('fromLocation')
  const transferToLocation = transferForm.watch('toLocation')
  const transferQuantity = transferForm.watch('quantity')
  const adjustmentProductSku = adjustmentForm.watch('productSku')
  const adjustmentLocation = adjustmentForm.watch('location')
  const adjustmentReason = adjustmentForm.watch('reason')
  const adjustmentQuantity = adjustmentForm.watch('quantity')
  const adjustmentSystemQuantity = adjustmentForm.watch('systemQuantity')
  const adjustmentActualQuantity = adjustmentForm.watch('actualQuantity')
  const selectedTransferProduct = activeProducts.find((product) => product.sku === transferProductSku)
  const selectedAdjustmentProduct = activeProducts.find((product) => product.sku === adjustmentProductSku)
  const transferStockItem = stockItems.find((item) =>
    item.sku === transferProductSku && item.location === transferFromLocation
  )
  const adjustmentStockItem = stockItems.find((item) =>
    item.sku === adjustmentProductSku && item.location === adjustmentLocation
  )
  const transferAvailableQuantity = transferStockItem?.available ?? 0
  const adjustmentAvailableQuantity = adjustmentStockItem?.available ?? 0
  const adjustmentVariance = Number(adjustmentActualQuantity || 0) - Number(adjustmentSystemQuantity || 0)
  const isCountVariance = adjustmentReason === 'Count Variance'
  const createStockTransferMutation = useCreateStockTransferMutation({
    onSuccess: () => setSuccessMessage('Transfer created successfully.'),
    onError: () => {
      setFailureMessage('The transfer could not be created. Please check your connection or backend service, then try again.')
    },
  })
  const createStockAdjustmentMutation = useCreateStockAdjustmentMutation({
    onSuccess: () => setSuccessMessage('Adjustment created successfully.'),
    onError: () => {
      setFailureMessage('The adjustment could not be created. Please check your connection or backend service, then try again.')
    },
  })
  const submitTransferForm = transferForm.handleSubmit((values) =>
    createStockTransferMutation.mutate(toCreateStockTransferPayload(values)),
  )
  const submitAdjustmentForm = adjustmentForm.handleSubmit((values) =>
    createStockAdjustmentMutation.mutate(toCreateStockAdjustmentPayload(values)),
  )

  useEffect(() => {
    if (transferProductSku || productOptions.length === 0) {
      return
    }

    transferForm.setValue('productSku', productOptions[0].value, {
      shouldDirty: false,
      shouldValidate: true,
    })
  }, [productOptions, transferForm, transferProductSku])

  useEffect(() => {
    if (adjustmentProductSku || productOptions.length === 0) {
      return
    }

    adjustmentForm.setValue('productSku', productOptions[0].value, {
      shouldDirty: false,
      shouldValidate: true,
    })
  }, [adjustmentForm, adjustmentProductSku, productOptions])

  useEffect(() => {
    const nextDestination = transferFromLocation === 'Cold Storage' ? 'Main Bar' : 'Cold Storage'

    if (transferToLocation !== transferFromLocation) {
      return
    }

    transferForm.setValue('toLocation', nextDestination, {
      shouldDirty: true,
      shouldValidate: true,
    })
  }, [transferForm, transferFromLocation, transferToLocation])

  useEffect(() => {
    transferForm.setValue('availableQuantity', transferAvailableQuantity, {
      shouldDirty: false,
      shouldValidate: true,
    })
    transferForm.trigger('quantity')
  }, [transferAvailableQuantity, transferForm])

  useEffect(() => {
    adjustmentForm.setValue('availableQuantity', adjustmentAvailableQuantity, {
      shouldDirty: false,
      shouldValidate: true,
    })
    adjustmentForm.setValue('systemQuantity', adjustmentAvailableQuantity, {
      shouldDirty: false,
      shouldValidate: true,
    })

    if (!adjustmentForm.formState.dirtyFields.actualQuantity) {
      adjustmentForm.setValue('actualQuantity', adjustmentAvailableQuantity, {
        shouldDirty: false,
        shouldValidate: true,
      })
    }

    adjustmentForm.trigger(['quantity', 'actualQuantity'])
  }, [adjustmentAvailableQuantity, adjustmentForm])

  function confirmSuccess() {
    setSuccessMessage('')

    if (mode === 'transfer') {
      createStockTransferMutation.reset()
      transferForm.reset({
        ...defaultTransferValues,
        productSku: productOptions[0]?.value ?? '',
        availableQuantity: transferAvailableQuantity,
      })
      return
    }

    createStockAdjustmentMutation.reset()
    adjustmentForm.reset({
      ...defaultAdjustmentValues,
      productSku: productOptions[0]?.value ?? '',
      availableQuantity: adjustmentAvailableQuantity,
      systemQuantity: adjustmentAvailableQuantity,
      actualQuantity: adjustmentAvailableQuantity,
    })
  }

  function confirmFailure() {
    createStockTransferMutation.reset()
    createStockAdjustmentMutation.reset()
    setFailureMessage('')
  }

  const isFormValid = mode === 'transfer'
    ? transferForm.formState.isValid
    : adjustmentForm.formState.isValid
  const isSubmitting = mode === 'transfer'
    ? createStockTransferMutation.isPending
    : createStockAdjustmentMutation.isPending
  const selectedProduct = mode === 'transfer' ? selectedTransferProduct : selectedAdjustmentProduct
  const previewQuantity = mode === 'transfer'
    ? Number(transferQuantity || 0)
    : isCountVariance ? Math.abs(adjustmentVariance) : Number(adjustmentQuantity || 0)
  const previewQuantityClass = mode === 'adjustment' && isCountVariance && adjustmentVariance < 0
    ? 'red-text'
    : 'green-text'

  return (
    <>
      <div className="embedded-form-header">
        <div>
          <span>{config.eyebrow}</span>
          <h2>{config.title}</h2>
          <p>{config.description}</p>
        </div>
        <span className="shift-chip"><i /> Draft</span>
      </div>
      <form
        className="inventory-create-layout"
        onSubmit={mode === 'transfer' ? submitTransferForm : submitAdjustmentForm}
        noValidate
      >
        <div className="inventory-create-main">
          <Panel title="Movement Details" icon={Icon}>
            <div className="inventory-form">
              {mode === 'transfer' ? (
                <>
                  <label className="wide" data-invalid={transferForm.formState.errors.productSku ? true : undefined}>
                    Product
                    <Controller
                      name="productSku"
                      control={transferForm.control}
                      render={({ field }) => (
                        <Select value={field.value || null} onValueChange={(value) => field.onChange(value ?? '')} items={productOptions}>
                          <SelectTrigger aria-invalid={!!transferForm.formState.errors.productSku} onBlur={field.onBlur}>
                            <SelectValue placeholder={productsQuery.isLoading ? 'Loading products...' : 'Select a product'} />
                          </SelectTrigger>
                          <SelectContent>
                            {productOptions.map((option) => (
                              <SelectItem key={option.value} value={option.value}>
                                {option.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      )}
                    />
                    <FieldError message={transferForm.formState.errors.productSku?.message} />
                  </label>
                  <label data-invalid={transferForm.formState.errors.fromLocation ? true : undefined}>
                    From Location
                    <Controller
                      name="fromLocation"
                      control={transferForm.control}
                      render={({ field }) => (
                        <Select value={field.value || null} onValueChange={(value) => field.onChange(value ?? '')}>
                          <SelectTrigger aria-invalid={!!transferForm.formState.errors.fromLocation} onBlur={field.onBlur}>
                            <SelectValue placeholder="Select source" />
                          </SelectTrigger>
                          <SelectContent>
                            {inventoryLocationOptions.map((option) => (
                              <SelectItem key={option} value={option}>
                                {option}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      )}
                    />
                    <FieldError message={transferForm.formState.errors.fromLocation?.message} />
                  </label>
                  <label data-invalid={transferForm.formState.errors.toLocation ? true : undefined}>
                    To Location
                    <Controller
                      name="toLocation"
                      control={transferForm.control}
                      render={({ field }) => (
                        <Select value={field.value || null} onValueChange={(value) => field.onChange(value ?? '')}>
                          <SelectTrigger aria-invalid={!!transferForm.formState.errors.toLocation} onBlur={field.onBlur}>
                            <SelectValue placeholder="Select destination" />
                          </SelectTrigger>
                          <SelectContent>
                            {inventoryLocationOptions
                              .filter((option) => option !== transferFromLocation)
                              .map((option) => (
                                <SelectItem key={option} value={option}>
                                  {option}
                                </SelectItem>
                              ))}
                          </SelectContent>
                        </Select>
                      )}
                    />
                    <FieldError message={transferForm.formState.errors.toLocation?.message} />
                  </label>
                  <label>
                    Available at Source
                    <input value={stockItemsQuery.isLoading ? 'Loading...' : transferAvailableQuantity} readOnly />
                  </label>
                  <label data-invalid={transferForm.formState.errors.quantity ? true : undefined}>
                    Transfer Quantity
                    <input
                      type="number"
                      min="1"
                      step="1"
                      placeholder="0"
                      aria-invalid={!!transferForm.formState.errors.quantity}
                      {...transferForm.register('quantity')}
                    />
                    <FieldError message={transferForm.formState.errors.quantity?.message} />
                  </label>
                  <label className="wide" data-invalid={transferForm.formState.errors.notes ? true : undefined}>
                    Notes
                    <textarea
                      className="inventory-notes-input"
                      maxLength={100}
                      placeholder="Add operational context for approval and audit..."
                      aria-invalid={!!transferForm.formState.errors.notes}
                      {...transferForm.register('notes')}
                    />
                    <FieldError message={transferForm.formState.errors.notes?.message} />
                  </label>
                </>
              ) : (
                <>
                  <label className="wide" data-invalid={adjustmentForm.formState.errors.productSku ? true : undefined}>
                    Product
                    <Controller
                      name="productSku"
                      control={adjustmentForm.control}
                      render={({ field }) => (
                        <Select value={field.value || null} onValueChange={(value) => field.onChange(value ?? '')} items={productOptions}>
                          <SelectTrigger aria-invalid={!!adjustmentForm.formState.errors.productSku} onBlur={field.onBlur}>
                            <SelectValue placeholder={productsQuery.isLoading ? 'Loading products...' : 'Select a product'} />
                          </SelectTrigger>
                          <SelectContent>
                            {productOptions.map((option) => (
                              <SelectItem key={option.value} value={option.value}>
                                {option.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      )}
                    />
                    <FieldError message={adjustmentForm.formState.errors.productSku?.message} />
                  </label>
                  <label data-invalid={adjustmentForm.formState.errors.location ? true : undefined}>
                    Location
                    <Controller
                      name="location"
                      control={adjustmentForm.control}
                      render={({ field }) => (
                        <Select value={field.value || null} onValueChange={(value) => field.onChange(value ?? '')}>
                          <SelectTrigger aria-invalid={!!adjustmentForm.formState.errors.location} onBlur={field.onBlur}>
                            <SelectValue placeholder="Select location" />
                          </SelectTrigger>
                          <SelectContent>
                            {inventoryLocationOptions.map((option) => (
                              <SelectItem key={option} value={option}>
                                {option}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      )}
                    />
                    <FieldError message={adjustmentForm.formState.errors.location?.message} />
                  </label>
                  <label data-invalid={adjustmentForm.formState.errors.reason ? true : undefined}>
                    Reason
                    <Controller
                      name="reason"
                      control={adjustmentForm.control}
                      render={({ field }) => (
                        <Select value={field.value || null} onValueChange={(value) => field.onChange(value ?? '')}>
                          <SelectTrigger aria-invalid={!!adjustmentForm.formState.errors.reason} onBlur={field.onBlur}>
                            <SelectValue placeholder="Select reason" />
                          </SelectTrigger>
                          <SelectContent>
                            {stockAdjustmentReasonOptions.map((option) => (
                              <SelectItem key={option} value={option}>
                                {option}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      )}
                    />
                    <FieldError message={adjustmentForm.formState.errors.reason?.message} />
                  </label>
                  {isCountVariance ? (
                    <>
                      <label>
                        System Quantity
                        <input value={stockItemsQuery.isLoading ? 'Loading...' : Number(adjustmentSystemQuantity || 0)} readOnly />
                      </label>
                      <label data-invalid={adjustmentForm.formState.errors.actualQuantity ? true : undefined}>
                        Actual Quantity
                        <input
                          type="number"
                          min="0"
                          step="1"
                          aria-invalid={!!adjustmentForm.formState.errors.actualQuantity}
                          {...adjustmentForm.register('actualQuantity')}
                        />
                        <FieldError message={adjustmentForm.formState.errors.actualQuantity?.message} />
                      </label>
                      <label>
                        Variance
                        <input value={adjustmentVariance} readOnly />
                      </label>
                    </>
                  ) : (
                    <>
                      <label>
                        Available at Location
                        <input value={stockItemsQuery.isLoading ? 'Loading...' : adjustmentAvailableQuantity} readOnly />
                      </label>
                      <label data-invalid={adjustmentForm.formState.errors.quantity ? true : undefined}>
                        Bottles Affected
                        <input
                          type="number"
                          min="1"
                          step="1"
                          placeholder="0"
                          aria-invalid={!!adjustmentForm.formState.errors.quantity}
                          {...adjustmentForm.register('quantity')}
                        />
                        <FieldError message={adjustmentForm.formState.errors.quantity?.message} />
                      </label>
                    </>
                  )}
                  <label className="wide" data-invalid={adjustmentForm.formState.errors.notes ? true : undefined}>
                    Notes
                    <textarea
                      className="inventory-notes-input"
                      maxLength={100}
                      placeholder="Add operational context for approval and audit..."
                      aria-invalid={!!adjustmentForm.formState.errors.notes}
                      {...adjustmentForm.register('notes')}
                    />
                    <FieldError message={adjustmentForm.formState.errors.notes?.message} />
                  </label>
                </>
              )}
              {productsQuery.isError && (
                <p className="form-error wide">Products could not be loaded. Please check your backend service.</p>
              )}
              {stockItemsQuery.isError && (
                <p className="form-error wide">Stock availability could not be loaded. Please check your backend service.</p>
              )}
            </div>
          </Panel>
        </div>
        <aside className="inventory-create-side">
          <Panel title="Preview" icon={PackageCheck}>
            <div className="movement-preview">
              <StatusBadge>{mode === 'adjustment' ? 'Pending' : 'Draft'}</StatusBadge>
              <h3>{selectedProduct?.name ?? 'Select a product'}</h3>
              <div>
                <span>{mode === 'transfer' ? 'Source' : 'Location'}</span>
                <b>{mode === 'transfer' ? transferFromLocation : adjustmentLocation}</b>
              </div>
              {mode === 'transfer' && <div><span>Destination</span><b>{transferToLocation}</b></div>}
              {mode === 'adjustment' && <div><span>Reason</span><b>{adjustmentReason}</b></div>}
              <div>
                <span>{mode === 'transfer' ? 'Available' : isCountVariance ? 'System Quantity' : 'Available'}</span>
                <b>{mode === 'transfer' ? transferAvailableQuantity : adjustmentAvailableQuantity}</b>
              </div>
              <div>
                <span>{mode === 'adjustment' && isCountVariance ? 'Variance' : 'Quantity'}</span>
                <b className={previewQuantityClass}>{mode === 'adjustment' && isCountVariance ? adjustmentVariance : previewQuantity}</b>
              </div>
              <button
                className="action-button"
                type="submit"
                disabled={
                  !isFormValid ||
                  productsQuery.isLoading ||
                  stockItemsQuery.isLoading ||
                  isSubmitting
                }
              >
                <Check /> {isSubmitting ? 'Creating...' : config.submitLabel}
              </button>
            </div>
          </Panel>
        </aside>
      </form>
      {successMessage && (
        <div className="modal-backdrop" role="presentation">
          <div className="success-modal" role="dialog" aria-modal="true" aria-labelledby="inventory-success-title">
            <div className="success-icon">✓</div>
            <h2 id="inventory-success-title">{successMessage}</h2>
            <p>The stock movement ledger and stock balances have been refreshed.</p>
            <button className="action-button" onClick={confirmSuccess} type="button">Done</button>
          </div>
        </div>
      )}
      {failureMessage && (
        <div className="modal-backdrop" role="presentation">
          <div className="success-modal" role="dialog" aria-modal="true" aria-labelledby="inventory-failure-title">
            <div className="failure-icon">X</div>
            <h2 id="inventory-failure-title">
              {mode === 'transfer' ? 'Transfer Could Not Be Created' : 'Adjustment Could Not Be Created'}
            </h2>
            <p>{failureMessage}</p>
            <button className="action-button" onClick={confirmFailure} type="button">OK</button>
          </div>
        </div>
      )}
    </>
  )
}

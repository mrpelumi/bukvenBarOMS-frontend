'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useMemo, useState } from 'react'
import { Controller, useFieldArray, useForm } from 'react-hook-form'
import { ArrowLeft, Check, PackagePlus, Plus, Trash2 } from 'lucide-react'
import { PageHeader } from '@/components/ui/page-header'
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
  purchaseNeedOptions,
  receivingLocationOptions,
  type ReceivingLocation,
} from '@/lib/api/procurement'
import type { ProductResponse } from '@/lib/api/products'
import {
  getDefaultPurchaseOrderValues,
  nextPurchaseItem,
  purchaseOrderSchema,
  todayInputValue,
  toCreatePurchaseOrderPayload,
  type PurchaseOrderFormInput,
  type PurchaseOrderFormValues,
} from '@/lib/forms/procurement'
import {
  useCreatePurchaseOrderMutation,
  useProcurementQuery,
  useUpdatePurchaseOrderMutation,
} from '@/lib/query/procurement'
import { useProductsQuery } from '@/lib/query/products'

function itemTotal(item: { quantity?: unknown, unitCost?: unknown }) {
  return (Number(item.quantity) || 0) * (Number(item.unitCost) || 0)
}

function FieldError({ message }: { message?: string }) {
  if (!message) {
    return null
  }

  return <small className="field-error">{message}</small>
}

function procurementStatusLabel(status?: string) {
  if (!status || status.toUpperCase() === 'DRAFT') {
    return 'Draft'
  }

  return status
}

export function CreatePurchaseView({ mode = 'create', purchaseId }: { mode?: 'create' | 'edit', purchaseId?: string }) {
  const router = useRouter()
  const purchaseOrderNumber = purchaseId ? decodeURIComponent(purchaseId) : ''
  const productsQuery = useProductsQuery()
  const procurementQuery = useProcurementQuery(purchaseOrderNumber, {
    enabled: mode === 'edit' && Boolean(purchaseOrderNumber),
  })
  const activeProducts = useMemo(
    () => (productsQuery.data?.content ?? []).filter((product) => product.active),
    [productsQuery.data],
  )
  const existingRecord = mode === 'edit' ? procurementQuery.data : undefined
  const defaultPurchaseValues = useMemo(
    () => getDefaultPurchaseOrderValues(existingRecord, activeProducts),
    [existingRecord, activeProducts],
  )
  const minimumDeliveryDate = useMemo(() => todayInputValue(), [])
  const {
    control,
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors, isValid },
  } = useForm<PurchaseOrderFormInput, unknown, PurchaseOrderFormValues>({
    resolver: zodResolver(purchaseOrderSchema),
    defaultValues: defaultPurchaseValues,
    mode: 'onChange',
  })
  const { fields, append, remove } = useFieldArray({
    control,
    name: 'items',
  })
  const [purchaseSaved, setPurchaseSaved] = useState(false)
  const [purchaseFailed, setPurchaseFailed] = useState(false)
  const createPurchaseOrderMutation = useCreatePurchaseOrderMutation({
    onSuccess: () => {
      reset(getDefaultPurchaseOrderValues(undefined, activeProducts))
      setPurchaseSaved(true)
    },
    onError: () => setPurchaseFailed(true),
  })
  const updatePurchaseOrderMutation = useUpdatePurchaseOrderMutation(purchaseOrderNumber, {
    onSuccess: () => setPurchaseSaved(true),
    onError: () => setPurchaseFailed(true),
  })
  const watchedItems = watch('items') ?? []
  const purchaseNeed = watch('purchaseNeed')
  const isLegacyPurchaseNeed = Boolean(purchaseNeed) && !purchaseNeedOptions.includes(purchaseNeed as (typeof purchaseNeedOptions)[number])
  const supplier = watch('supplier')
  const receivingLocation = watch('receivingLocation')
  const nextItemId = Math.max(...watchedItems.map((item) => item.rowId), 0) + 1
  const subtotal = watchedItems.reduce((sum, item) => sum + itemTotal(item), 0)
  const pageTitle = mode === 'edit' ? 'Update Procurement Order' : 'Create Purchase Order'
  const submitLabel = mode === 'edit' ? 'Update Purchase Order' : 'Create Purchase Order'
  const selectedProductSkus = watchedItems.map((item) => item.productSku).filter(Boolean)
  const activeMutation = mode === 'edit' ? updatePurchaseOrderMutation : createPurchaseOrderMutation
  const onSubmit = handleSubmit((values) => activeMutation.mutate(toCreatePurchaseOrderPayload(values)))

  useEffect(() => {
    reset(defaultPurchaseValues)
  }, [defaultPurchaseValues, reset])

  function setItemProduct(index: number, productSku: string) {
    const product = activeProducts.find((candidate) => candidate.sku === productSku)

    setValue(`items.${index}.productSku`, productSku, { shouldDirty: true, shouldValidate: true })
    setValue(`items.${index}.unitCost`, product?.costPrice ?? 0, { shouldDirty: true, shouldValidate: true })
  }

  function productsAvailableForItem(productSku: string) {
    return activeProducts.filter((product) =>
      product.sku === productSku || !selectedProductSkus.includes(product.sku)
    )
  }

  function productSelectLabel(productSku: string) {
    return activeProducts.find((product) => product.sku === productSku)?.name ?? productSku
  }

  function addPurchaseItem() {
    const nextProduct = activeProducts.find((product) => !selectedProductSkus.includes(product.sku))

    append(nextPurchaseItem(nextItemId, nextProduct), { shouldFocus: false })
  }

  function confirmPurchaseSaved() {
    setPurchaseSaved(false)
    createPurchaseOrderMutation.reset()
    updatePurchaseOrderMutation.reset()
    router.push('/procurement')
  }

  return (
    <>
      <Link className="icon-button page-back-button" href="/procurement" aria-label="Back to procurement">
        <ArrowLeft />
      </Link>
      <PageHeader
        eyebrow="Supply Chain"
        title={pageTitle}
        description={mode === 'edit' ? 'Update the pending procurement order before approval.' : 'Procure multiple products in one purchase order for the bar operation.'}
        action={<span className="shift-chip"><i /> {procurementStatusLabel(mode === 'edit' ? existingRecord?.status : undefined)}</span>}
      />
      {mode === 'edit' && procurementQuery.isLoading && (
        <div className="panel table-empty">Loading procurement order...</div>
      )}
      {mode === 'edit' && procurementQuery.isError && (
        <div className="panel table-empty">Procurement order could not be loaded.</div>
      )}
      <form className="purchase-create-layout" onSubmit={onSubmit} noValidate>
        <div className="purchase-create-main">
          <Panel title="Purchase Details" icon={PackagePlus}>
            <div className="purchase-form-grid">
              <label data-invalid={errors.purchaseNeed ? true : undefined}>
                Purchase Need
                <Controller
                  name="purchaseNeed"
                  control={control}
                  render={({ field }) => (
                    <Select<string>
                      value={field.value || null}
                      onValueChange={(value) => field.onChange(value ?? '')}
                    >
                      <SelectTrigger aria-invalid={!!errors.purchaseNeed} aria-label="Select purchase need" onBlur={field.onBlur}>
                        <SelectValue placeholder="Select purchase need" />
                      </SelectTrigger>
                      <SelectContent>
                        {isLegacyPurchaseNeed && (
                          <SelectItem value={purchaseNeed}>{purchaseNeed}</SelectItem>
                        )}
                        {purchaseNeedOptions.map((option) => (
                          <SelectItem key={option} value={option}>
                            {option}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
                <FieldError message={errors.purchaseNeed?.message} />
              </label>
              <label data-invalid={errors.supplier ? true : undefined}>
                Supplier
                <input maxLength={100} aria-invalid={!!errors.supplier} {...register('supplier')} />
                <FieldError message={errors.supplier?.message} />
              </label>
              <label data-invalid={errors.expectedDelivery ? true : undefined}>
                Expected Delivery
                <input
                  type="date"
                  min={minimumDeliveryDate}
                  aria-invalid={!!errors.expectedDelivery}
                  {...register('expectedDelivery')}
                />
                <FieldError message={errors.expectedDelivery?.message} />
              </label>
              <label data-invalid={errors.receivingLocation ? true : undefined}>
                Receiving Location
                <Controller
                  name="receivingLocation"
                  control={control}
                  render={({ field }) => (
                    <Select<ReceivingLocation>
                      value={field.value as ReceivingLocation || null}
                      onValueChange={(value) => field.onChange(value ?? '')}
                    >
                      <SelectTrigger aria-invalid={!!errors.receivingLocation} aria-label="Select receiving location" onBlur={field.onBlur}>
                        <SelectValue placeholder="Select location" />
                      </SelectTrigger>
                      <SelectContent>
                        {receivingLocationOptions.map((option) => (
                          <SelectItem key={option} value={option}>
                            {option}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
                <FieldError message={errors.receivingLocation?.message} />
              </label>
            </div>
          </Panel>
          <Panel
            title="Products to Procure"
            countLabel={`${fields.length} ITEMS`}
            actions={
              <button
                className="action-button secondary"
                disabled={productsQuery.isLoading || activeProducts.length <= selectedProductSkus.length}
                onClick={addPurchaseItem}
                type="button"
              >
                <Plus /> Add Product
              </button>
            }
          >
            <div className="purchase-lines">
              <div className="purchase-line-head">
                <span>Product</span>
                <span>Qty</span>
                <span>Unit Cost</span>
                <span>Total</span>
                <span />
              </div>
              {productsQuery.isLoading && (
                <div className="table-empty">Loading products...</div>
              )}
              {productsQuery.isError && (
                <div className="table-empty">Products could not be loaded for procurement.</div>
              )}
              {fields.map((field, index) => {
                const item = watchedItems[index] ?? field
                const itemErrors = errors.items?.[index]

                return (
                <div className="purchase-line-row" key={field.id}>
                  <div>
                    <Controller
                      name={`items.${index}.productSku`}
                      control={control}
                      render={({ field: productField }) => (
                        <Select<string>
                          value={productField.value || null}
                          onValueChange={(value) => value && setItemProduct(index, value)}
                          itemToStringLabel={productSelectLabel}
                        >
                          <SelectTrigger aria-invalid={!!itemErrors?.productSku} aria-label="Select product to procure" onBlur={productField.onBlur}>
                            <SelectValue placeholder="Select product" />
                          </SelectTrigger>
                          <SelectContent>
                            {productsAvailableForItem(productField.value).map((product) => (
                              <SelectItem key={product.id} value={product.sku}>
                                {product.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      )}
                    />
                    <FieldError message={itemErrors?.productSku?.message} />
                  </div>
                  <div>
                    <input type="number" min="1" step="1" inputMode="numeric" aria-invalid={!!itemErrors?.quantity} {...register(`items.${index}.quantity`)} />
                    <FieldError message={itemErrors?.quantity?.message} />
                  </div>
                  <div>
                    <input type="number" min="0" step="0.01" inputMode="decimal" aria-invalid={!!itemErrors?.unitCost} {...register(`items.${index}.unitCost`)} />
                    <FieldError message={itemErrors?.unitCost?.message} />
                  </div>
                  <strong>₦{itemTotal(item).toLocaleString()}</strong>
                  <button
                    aria-label="Remove purchase item"
                    className="remove-row-button"
                    disabled={fields.length === 1}
                    onClick={() => remove(index)}
                    type="button"
                  >
                    <Trash2 />
                  </button>
                </div>
              )})}
              <FieldError message={errors.items?.root?.message ?? errors.items?.message} />
            </div>
          </Panel>
        </div>
        <aside className="purchase-summary panel">
          <StatusBadge>{procurementStatusLabel(mode === 'edit' ? existingRecord?.status : undefined)}</StatusBadge>
          <h2>Purchase Summary</h2>
          <div><span>Need</span><b>{purchaseNeed || 'Not set'}</b></div>
          <div><span>Supplier</span><b>{supplier || 'Not set'}</b></div>
          <div><span>Receiving</span><b>{receivingLocation}</b></div>
          <div><span>Line Items</span><b>{fields.length}</b></div>
          <div className="total"><span>Estimated Total</span><strong>₦{subtotal.toLocaleString()}</strong></div>
          <button
            className="action-button"
            disabled={!isValid || activeMutation.isPending || (mode === 'edit' && procurementQuery.isLoading)}
            type="submit"
          >
            <Check /> {activeMutation.isPending ? 'Saving...' : submitLabel}
          </button>
        </aside>
      </form>
      {purchaseSaved && (
        <div className="modal-backdrop" role="presentation">
          <div className="success-modal" role="dialog" aria-modal="true" aria-labelledby="purchase-success-title">
            <div className="success-icon">✓</div>
            <h2 id="purchase-success-title">{mode === 'edit' ? 'Procurement Order Updated' : 'Purchase Order Created Successfully'}</h2>
            <p>{mode === 'edit' ? 'The purchase order details have been updated.' : 'The purchase order has been submitted for pending approval.'}</p>
            <button className="action-button" onClick={confirmPurchaseSaved} type="button">OK</button>
          </div>
        </div>
      )}
      {purchaseFailed && (
        <div className="modal-backdrop" role="presentation">
          <div className="success-modal" role="dialog" aria-modal="true" aria-labelledby="purchase-failure-title">
            <div className="failure-icon">X</div>
            <h2 id="purchase-failure-title">{mode === 'edit' ? 'Procurement Order Was Not Updated' : 'Purchase Order Was Not Created'}</h2>
            <p>{mode === 'edit' ? 'We could not update this procurement order right now. Please check the details and try again.' : 'We could not create this purchase order right now. Please check the details and try again.'}</p>
            <button className="action-button" onClick={() => setPurchaseFailed(false)} type="button">OK</button>
          </div>
        </div>
      )}
    </>
  )
}

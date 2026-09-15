'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowLeft, TriangleAlert as AlertTriangle, Check, Search, Trash2, X } from 'lucide-react'
import { Controller, useFieldArray, useForm } from 'react-hook-form'
import { PageHeader } from '@/components/ui/page-header'
import { Panel } from '@/components/ui/panel'
import { paymentMethods, GlassWater } from '@/lib/data'
import type { ProductResponse } from '@/lib/api/products'
import { useProductSearchQuery } from '@/lib/query/products'
import { useStockItemsQuery } from '@/lib/query/inventory'
import {
  createSalesBatchSchema,
  getDefaultSalesBatchValues,
  toCreateSalesBatchPayload,
  type CreateSalesBatchFormInput,
  type CreateSalesBatchFormValues,
} from '@/lib/forms/sales'
import { useCreateSalesBatchMutation } from '@/lib/query/sales'

function parseAmount(value: string) {
  return Number(value.replace(/[^\d]/g, '')) || 0
}

function displaySkuSuffix(sku: string) {
  return sku.split('-').at(-1) ?? sku
}

function productToSalesItem(product: ProductResponse, available: number) {
  return {
    productSku: product.sku,
    productName: product.name,
    quantity: 1,
    unitPrice: product.sellingPrice,
    availableQuantity: available,
  }
}

export function SalesBatchView() {
  const router = useRouter()
  const defaultSalesBatchValues = useMemo(
    () => getDefaultSalesBatchValues(paymentMethods.map((method) => method.label)),
    [],
  )
  const {
    control,
    handleSubmit,
    getValues,
    setValue,
    trigger,
    watch,
    formState: { errors, isValid },
  } = useForm<CreateSalesBatchFormInput, unknown, CreateSalesBatchFormValues>({
    resolver: zodResolver(createSalesBatchSchema),
    defaultValues: defaultSalesBatchValues,
    mode: 'onChange',
  })
  const {
    append,
    remove,
    update,
  } = useFieldArray({
    control,
    name: 'items',
  })
  const [query, setQuery] = useState('')
  const [submittedQuery, setSubmittedQuery] = useState('')
  const [selectedProducts, setSelectedProducts] = useState<ProductResponse[]>([])
  const [quantityWarning, setQuantityWarning] = useState('')
  const [showFinalizeModal, setShowFinalizeModal] = useState(false)
  const [pendingSalesBatch, setPendingSalesBatch] = useState<CreateSalesBatchFormValues | null>(null)
  const productSearchQuery = useProductSearchQuery(submittedQuery)
  const stockItemsQuery = useStockItemsQuery()
  const createSalesBatchMutation = useCreateSalesBatchMutation()
  const items = watch('items') ?? []
  const payments = watch('payments') ?? []
  const availableStockBySku = useMemo(() => {
    const stockMap = new Map<string, number>()

    stockItemsQuery.data?.content
      ?.filter((stockItem) => stockItem.location === 'Main Bar')
      .forEach((stockItem) => {
      stockMap.set(stockItem.sku, (stockMap.get(stockItem.sku) ?? 0) + stockItem.available)
    })

    return stockMap
  }, [stockItemsQuery.data])
  const total = items.reduce((sum, item) => sum + Number(item.quantity || 0) * Number(item.unitPrice || 0), 0)
  const due = total
  const paymentTotal = payments.reduce((sum, method) => sum + Number(method.amount || 0), 0)
  const isOverpaid = paymentTotal > total
  const isUnderpaid = paymentTotal < total
  const isExactPayment = paymentTotal === total
  const canFinalizeSales = total > 0 && isExactPayment && isValid && !createSalesBatchMutation.isPending
  const availableProducts = (productSearchQuery.data ?? []).filter((product) => {
    const productNameMatches = product.name.toLowerCase().includes(submittedQuery.toLowerCase())
    const isAlreadySelected = selectedProducts.some((selected) => selected.sku === product.sku)
    const isAlreadyInBatch = items.some((item) => item.productSku === product.sku)

    return productNameMatches && product.active && !isAlreadySelected && !isAlreadyInBatch
  })
  const showProductDropdown = submittedQuery.length > 0 && availableProducts.length > 0
  const hasSearchTerm = query.trim().length > 0

  useEffect(() => {
    setValue('totalAmount', total, { shouldDirty: true, shouldValidate: true })
  }, [setValue, total])

  function selectProduct(product: ProductResponse) {
    setSelectedProducts([...selectedProducts, product])
    setSubmittedQuery('')
    setQuery('')
  }

  function searchProducts() {
    setSubmittedQuery(query.trim())
  }

  function addSelectedProducts() {
    if (!selectedProducts.length) {
      return
    }

    const selectedItems = selectedProducts
      .map((product) => productToSalesItem(product, availableStockBySku.get(product.sku) ?? 0))
      .filter((item) => item.availableQuantity > 0)

    selectedItems.forEach((selectedItem) => {
      const currentItems = getValues('items') ?? []
      const existingIndex = currentItems.findIndex((item) => item.productSku === selectedItem.productSku)

      if (existingIndex >= 0) {
        const existingItem = currentItems[existingIndex]
        const nextQuantity = Math.min(
          existingItem.availableQuantity,
          existingItem.quantity + 1,
        )

        update(existingIndex, {
          ...existingItem,
          quantity: nextQuantity,
        })
      } else {
        append(selectedItem)
      }
    })
    trigger('items')
    setQuantityWarning(selectedItems.length < selectedProducts.length
      ? 'Products with no available stock were not added to the batch.'
      : ''
    )
    setSelectedProducts([])
  }

  function updateItemQuantity(index: number, nextQuantity: number) {
    const item = items[index]

    if (!item) {
      return
    }

    const clampedQuantity = Math.max(1, Math.min(item.availableQuantity, nextQuantity))

    setQuantityWarning(
      nextQuantity > item.availableQuantity
        ? `${item.productName} only has ${item.availableQuantity.toLocaleString()} unit${item.availableQuantity === 1 ? '' : 's'} available.`
        : ''
    )
    update(index, {
      ...item,
      quantity: clampedQuantity,
    })
    trigger(`items.${index}.quantity`)
  }

  const finalizeSales = handleSubmit((values) => {
    if (!canFinalizeSales) {
      return
    }

    setPendingSalesBatch(values)
    setShowFinalizeModal(true)
  })

  function confirmFinalizeSales() {
    if (!pendingSalesBatch) {
      return
    }

    createSalesBatchMutation.mutate(toCreateSalesBatchPayload(pendingSalesBatch), {
      onSuccess: () => {
        setShowFinalizeModal(false)
        router.push('/sales/transactions?salesBatchCreated=1')
      },
      onError: () => {
        setShowFinalizeModal(false)
      },
    })
  }

  return (
    <>
      <div className="sales-batch-page">
        <Link className="icon-button page-back-button" href="/sales" aria-label="Back to sales">
          <ArrowLeft />
        </Link>
        <PageHeader
          eyebrow="Revenue"
          title="Bulk Sales Entry"
          description="Record multiple transactions for the current shift."
          action={
            <span className="shift-chip"><i /> Shift: Evening</span>
          }
        />
        <form className="sales-layout" onSubmit={finalizeSales} noValidate>
          <div className="sales-main">
            <Panel title="">
              <div className="search-panel">
                <div className="product-picker">
                  <div className="product-search-row">
                    <label>
                      <Search />
                      <input
                        value={query}
                        onChange={(event) => setQuery(event.target.value)}
                        onKeyDown={(event) => {
                          if (event.key === 'Enter') {
                            event.preventDefault()
                            searchProducts()
                          }
                        }}
                        placeholder="Search products by name..."
                      />
                    </label>
                    <button
                      className="search-submit-button"
                      disabled={!hasSearchTerm || productSearchQuery.isFetching}
                      onClick={searchProducts}
                      type="button"
                    >
                      {productSearchQuery.isFetching ? 'Searching...' : 'Search'}
                    </button>
                  </div>
                  {showProductDropdown && (
                    <div className="product-picker-menu" role="listbox">
                      {availableProducts.map((product) => (
                        <button
                          disabled={(availableStockBySku.get(product.sku) ?? 0) <= 0}
                          key={product.id}
                          onClick={() => selectProduct(product)}
                          type="button"
                        >
                          <span>{product.name}</span>
                          <small>
                            SKU: {product.sku} · ₦{product.sellingPrice.toLocaleString()} · Available: {(availableStockBySku.get(product.sku) ?? 0).toLocaleString()}
                          </small>
                        </button>
                      ))}
                    </div>
                  )}
                  {submittedQuery && productSearchQuery.isError && (
                    <div className="batch-field-error">Products could not be loaded. Please try again.</div>
                  )}
                  {submittedQuery && !productSearchQuery.isFetching && !productSearchQuery.isError && !availableProducts.length && (
                    <div className="batch-search-empty">No active products found for "{submittedQuery}".</div>
                  )}
                </div>
                {selectedProducts.length > 0 && (
                  <div className="selected-products">
                    {selectedProducts.map((product) => (
                      <span key={product.id}>
                        {product.name}
                        <button
                          aria-label={`Remove ${product.name}`}
                          onClick={() => setSelectedProducts(selectedProducts.filter((selected) => selected.sku !== product.sku))}
                          type="button"
                        >
                          <X />
                        </button>
                      </span>
                    ))}
                    <button className="add-selected-products" onClick={addSelectedProducts} type="button">
                      Add
                    </button>
                  </div>
                )}
                {quantityWarning && (
                  <div className="batch-field-error">{quantityWarning}</div>
                )}
              </div>
            </Panel>
            <Panel title="Current Batch" countLabel={`${items.length} ITEMS`}>
              <div className="table-head sales-head">
                <span>PRODUCT</span>
                <span>QTY</span>
                <span>UNIT PRICE</span>
                <span>TOTAL</span>
                <span>ACTION</span>
              </div>
              <div className="sales-batch-table-body">
                {items.length === 0 && (
                  <div className="table-empty">Search and add products to start the current sales batch.</div>
                )}
                {items.map((item, index) => (
                  <div className="sales-row" key={item.productSku}>
                    <div className="product">
                      <div className="product-icon"><GlassWater /></div>
                      <div>
                        <strong>{item.productName}</strong>
                        <small>SKU: {displaySkuSuffix(item.productSku)} · Available: {item.availableQuantity.toLocaleString()}</small>
                      </div>
                    </div>
                    <div className="qty-cell">
                      <div className="qty">
                        <button
                          onClick={() => updateItemQuantity(index, item.quantity - 1)}
                          aria-label="Decrease quantity"
                          type="button"
                        >−</button>
                        <span>{item.quantity}</span>
                        <button
                          disabled={item.quantity >= item.availableQuantity}
                          onClick={() => updateItemQuantity(index, item.quantity + 1)}
                          aria-label="Increase quantity"
                          type="button"
                        >+</button>
                      </div>
                      {item.quantity >= item.availableQuantity && (
                        <small className="qty-error">Max stock reached</small>
                      )}
                      <small className="qty-error">{errors.items?.[index]?.quantity?.message}</small>
                    </div>
                    <span>₦{item.unitPrice.toLocaleString()}</span>
                    <strong>₦{(item.quantity * item.unitPrice).toLocaleString()}</strong>
                    <button
                      className="remove-row-button"
                      aria-label={`Remove ${item.productName}`}
                      onClick={() => {
                        remove(index)
                        trigger('items')
                      }}
                      type="button"
                    >
                      <Trash2 />
                    </button>
                  </div>
                ))}
              </div>
            </Panel>
          </div>
          <aside className="sales-side">
            <Panel title="Payment Methods">
              <div className="payments">
                {paymentMethods.map(({ label, icon: Icon }, index) => (
                  <label className="payment-row" key={label}>
                    <span className="payment-icon"><Icon /></span>
                    <span>{label}
                      <div className="money-input">
                        <b>₦</b>
                        <Controller
                          name={`payments.${index}.amount`}
                          control={control}
                          render={({ field }) => (
                            <input
                              value={Number(field.value) > 0 ? Number(field.value).toLocaleString() : ''}
                              onBlur={field.onBlur}
                              onChange={(event) => {
                                field.onChange(parseAmount(event.target.value))
                                trigger('payments')
                              }}
                            />
                          )}
                        />
                      </div>
                    </span>
                  </label>
                ))}
              </div>
            </Panel>
            <Panel title="Summary">
              <div className="summary">
                <div><span>Subtotal</span><b>₦{total.toLocaleString()}</b></div>
                <div className="total">
                  <span>Total Due</span>
                  <strong>₦{Math.round(due).toLocaleString()}</strong>
                </div>
                <div><span>Payment Total</span><b>₦{paymentTotal.toLocaleString()}</b></div>
                {isOverpaid && (
                  <div className="warning">
                    <AlertTriangle /> Payment inputs exceed product total. Please adjust allocations.
                  </div>
                )}
                {isUnderpaid && (
                  <div className="warning muted">
                    <AlertTriangle /> Payment is below product total. Enter the exact amount to finalize.
                  </div>
                )}
                {errors.payments?.message && (
                  <div className="warning muted">
                    <AlertTriangle /> {errors.payments.message}
                  </div>
                )}
                <button
                  className="action-button"
                  disabled={!canFinalizeSales}
                  type="submit"
                >
                  <Check /> {createSalesBatchMutation.isPending ? 'Finalizing...' : 'Finalize Sales'}
                </button>
                <button className="cancel" onClick={() => router.push('/sales')} type="button">
                  Cancel Batch
                </button>
              </div>
            </Panel>
          </aside>
        </form>
      </div>
      {showFinalizeModal && (
        <div className="modal-backdrop" role="presentation">
          <div className="success-modal" role="dialog" aria-modal="true" aria-labelledby="finalize-sales-title">
            <div className="success-icon"><Check /></div>
            <h2 id="finalize-sales-title">Finalize sales batch?</h2>
            <p>
              This batch has {items.length} item{items.length === 1 ? '' : 's'} with a total payment of ₦{paymentTotal.toLocaleString()}.
            </p>
            <div className="reason-modal-actions">
              <button className="cancel" onClick={() => setShowFinalizeModal(false)} type="button">Keep Editing</button>
              <button
                className="action-button"
                disabled={createSalesBatchMutation.isPending}
                onClick={confirmFinalizeSales}
                type="button"
              >
                {createSalesBatchMutation.isPending ? 'Finalizing...' : 'Finalize Batch'}
              </button>
            </div>
          </div>
        </div>
      )}
      {createSalesBatchMutation.isError && (
        <div className="modal-backdrop" role="presentation">
          <div className="success-modal" role="dialog" aria-modal="true" aria-labelledby="sales-failure-title">
            <div className="failure-icon">X</div>
            <h2 id="sales-failure-title">Sales Batch Could Not Be Finalized</h2>
            <p>Please check your connection or backend service, then try finalizing the batch again.</p>
            <button className="action-button" type="button" onClick={() => createSalesBatchMutation.reset()}>
              OK
            </button>
          </div>
        </div>
      )}
    </>
  )
}

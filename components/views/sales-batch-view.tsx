'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ArrowLeft, TriangleAlert as AlertTriangle, Check, Search, Trash2, X } from 'lucide-react'
import { PageHeader } from '@/components/ui/page-header'
import { Panel } from '@/components/ui/panel'
import { products, salesItems, paymentMethods, GlassWater } from '@/lib/data'
import type { Product, SalesItem } from '@/lib/types'

function parseAmount(value: string) {
  return Number(value.replace(/[^\d]/g, '')) || 0
}

function productToSalesItem(product: Product): SalesItem {
  return {
    name: product.name,
    sku: product.id,
    qty: 1,
    price: parseAmount(product.selling),
    icon: GlassWater,
  }
}

export function SalesBatchView() {
  const [items, setItems] = useState(salesItems)
  const [query, setQuery] = useState('')
  const [selectedProducts, setSelectedProducts] = useState<Product[]>([])
  const [payments, setPayments] = useState(
    paymentMethods.map((method) => ({ ...method, amount: parseAmount(method.amount) }))
  )
  const [showReasonModal, setShowReasonModal] = useState(false)
  const [shortPaymentReason, setShortPaymentReason] = useState('')
  const total = items.reduce((sum, item) => sum + item.qty * item.price, 0)
  const tax = total * 0.085
  const service = total * 0.1
  const due = total + tax + service
  const paymentTotal = payments.reduce((sum, method) => sum + method.amount, 0)
  const isOverpaid = paymentTotal > total
  const isUnderpaid = paymentTotal < total
  const isExactPayment = paymentTotal === total
  const availableProducts = products.filter((product) =>
    product.name.toLowerCase().includes(query.toLowerCase()) &&
    !selectedProducts.some((selected) => selected.id === product.id)
  )
  const showProductDropdown = query.trim().length > 0 && availableProducts.length > 0

  function selectProduct(product: Product) {
    setSelectedProducts([...selectedProducts, product])
    setQuery('')
  }

  function addSelectedProducts() {
    if (!selectedProducts.length) {
      return
    }

    const selectedItems = selectedProducts.map(productToSalesItem)

    setItems((currentItems) => {
      const nextItems = [...currentItems]

      selectedItems.forEach((selectedItem) => {
        const existingIndex = nextItems.findIndex((item) => item.sku === selectedItem.sku)

        if (existingIndex >= 0) {
          nextItems[existingIndex] = {
            ...nextItems[existingIndex],
            qty: nextItems[existingIndex].qty + 1,
          }
        } else {
          nextItems.push(selectedItem)
        }
      })

      return nextItems
    })
    setSelectedProducts([])
  }

  function finalizeSales() {
    if (isOverpaid || !items.length) {
      return
    }

    if (isUnderpaid) {
      setShowReasonModal(true)
      return
    }

    setShowReasonModal(false)
  }

  function submitShortPaymentReason() {
    if (!shortPaymentReason.trim()) {
      return
    }

    setShowReasonModal(false)
    setShortPaymentReason('')
  }

  return (
    <>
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
      <div className="sales-layout">
        <div className="sales-main">
          <Panel title="">
            <div className="search-panel">
              <div className="product-picker">
                <label>
                  <Search />
                  <input
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Scan barcode or search products..."
                  />
                </label>
                {showProductDropdown && (
                  <div className="product-picker-menu" role="listbox">
                    {availableProducts.map((product) => (
                      <button key={product.id} onClick={() => selectProduct(product)} type="button">
                        <span>{product.name}</span>
                        <small>SKU: {product.id} · ₦{product.selling}</small>
                      </button>
                    ))}
                  </div>
                )}
              </div>
              {selectedProducts.length > 0 && (
                <div className="selected-products">
                  {selectedProducts.map((product) => (
                    <span key={product.id}>
                      {product.name}
                      <button
                        aria-label={`Remove ${product.name}`}
                        onClick={() => setSelectedProducts(selectedProducts.filter((selected) => selected.id !== product.id))}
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
            {items.map((item, index) => (
              <div className="sales-row" key={item.sku}>
                <div className="product">
                  <div className="product-icon"><item.icon /></div>
                  <div>
                    <strong>{item.name}</strong>
                    <small>SKU: {item.sku}</small>
                  </div>
                </div>
                <div className="qty">
                  <button
                    onClick={() => setItems(items.map((x, i) => i === index ? { ...x, qty: Math.max(1, x.qty - 1) } : x))}
                    aria-label="Decrease quantity"
                  >−</button>
                  <span>{item.qty}</span>
                  <button
                    onClick={() => setItems(items.map((x, i) => i === index ? { ...x, qty: x.qty + 1 } : x))}
                    aria-label="Increase quantity"
                  >+</button>
                </div>
                <span>₦{item.price.toLocaleString()}</span>
                <strong>₦{(item.qty * item.price).toLocaleString()}</strong>
                <button
                  className="remove-row-button"
                  aria-label={`Remove ${item.name}`}
                  onClick={() => setItems(items.filter((_, i) => i !== index))}
                  type="button"
                >
                  <Trash2 />
                </button>
              </div>
            ))}
          </Panel>
        </div>
        <aside className="sales-side">
          <Panel title="Payment Methods">
            <div className="payments">
              {payments.map(({ label, amount, icon: Icon }, index) => (
                <label className="payment-row" key={label}>
                  <span className="payment-icon"><Icon /></span>
                  <span>{label}
                    <div className="money-input">
                      <b>₦</b>
                      <input
                        value={amount.toLocaleString()}
                        onChange={(event) => {
                          const nextAmount = parseAmount(event.target.value)
                          setPayments(payments.map((method, i) => i === index ? { ...method, amount: nextAmount } : method))
                        }}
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
              <div><span>Tax (8.5%)</span><b>₦{Math.round(tax).toLocaleString()}</b></div>
              <div><span>Service Charge (10%)</span><b>₦{Math.round(service).toLocaleString()}</b></div>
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
                  <AlertTriangle /> Payment is below product total. Add a reason before submitting.
                </div>
              )}
              {isExactPayment && (
                <div className="payment-ready">
                  <Check /> Payment matches product total.
                </div>
              )}
              <button
                className="action-button"
                disabled={isOverpaid || !items.length}
                onClick={finalizeSales}
                type="button"
              >
                <Check /> Finalize Sales
              </button>
              <button className="cancel">Cancel Batch</button>
            </div>
          </Panel>
        </aside>
      </div>
      {showReasonModal && (
        <div className="modal-backdrop" role="presentation">
          <div className="reason-modal" role="dialog" aria-modal="true" aria-labelledby="short-payment-title">
            <h2 id="short-payment-title">Add payment reason</h2>
            <p>Payment is ₦{(total - paymentTotal).toLocaleString()} below the product total.</p>
            <label>
              Reason
              <textarea
                value={shortPaymentReason}
                onChange={(event) => setShortPaymentReason(event.target.value)}
                placeholder="Enter reason for the lower payment..."
              />
            </label>
            <div className="reason-modal-actions">
              <button className="cancel" onClick={() => setShowReasonModal(false)} type="button">Cancel</button>
              <button
                className="action-button"
                disabled={!shortPaymentReason.trim()}
                onClick={submitShortPaymentReason}
                type="button"
              >
                Submit
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

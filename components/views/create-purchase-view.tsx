'use client'

import Link from 'next/link'
import { useState } from 'react'
import { ArrowLeft, Check, PackagePlus, Plus, Trash2 } from 'lucide-react'
import { PageHeader } from '@/components/ui/page-header'
import { Panel } from '@/components/ui/panel'
import { StatusBadge } from '@/components/ui/status-badge'
import { orders, procurementRequests, products } from '@/lib/data'
import type { Order, ProcurementLineItem, ProcurementRequest } from '@/lib/types'

type PurchaseItem = {
  id: number
  productId: string
  quantity: number
  unitCost: number
}

type PurchaseRecord = Order | ProcurementRequest

const activeProducts = products.filter((product) => product.status === 'Active')

function parseAmount(value: string) {
  return Number(value.replace(/[^\d]/g, '')) || 0
}

function nextPurchaseItem(id: number): PurchaseItem {
  const firstProduct = activeProducts[0]

  return {
    id,
    productId: firstProduct?.id ?? '',
    quantity: 1,
    unitCost: firstProduct ? parseAmount(firstProduct.cost) : 0,
  }
}

function itemTotal(item: PurchaseItem) {
  return item.quantity * item.unitCost
}

function recordId(record: PurchaseRecord) {
  return 'po' in record ? record.po : record.id
}

function dateInputValue(value: string) {
  const [datePart] = value.split(' (')
  const parsed = new Date(datePart)

  if (Number.isNaN(parsed.getTime())) {
    return '2026-08-31'
  }

  const month = String(parsed.getMonth() + 1).padStart(2, '0')
  const day = String(parsed.getDate()).padStart(2, '0')

  return `${parsed.getFullYear()}-${month}-${day}`
}

function productIdFromLineItem(item: ProcurementLineItem) {
  return activeProducts.find((product) => product.name === item.name)?.id ?? activeProducts[0]?.id ?? ''
}

function lineItemsFromRecord(record?: PurchaseRecord) {
  if (!record) {
    return [
      nextPurchaseItem(1),
      { ...nextPurchaseItem(2), productId: activeProducts[1]?.id ?? activeProducts[0]?.id ?? '', unitCost: activeProducts[1] ? parseAmount(activeProducts[1].cost) : 0 },
      { ...nextPurchaseItem(3), productId: activeProducts[2]?.id ?? activeProducts[0]?.id ?? '', quantity: 2, unitCost: activeProducts[2] ? parseAmount(activeProducts[2].cost) : 0 },
    ]
  }

  return record.items.map((item, index) => ({
    id: index + 1,
    productId: productIdFromLineItem(item),
    quantity: item.qty,
    unitCost: parseAmount(item.unitPrice),
  }))
}

export function CreatePurchaseView({ mode = 'create', purchaseId }: { mode?: 'create' | 'edit', purchaseId?: string }) {
  const existingRecord = [...orders, ...procurementRequests].find((record) => recordId(record).replace('#', '') === purchaseId)
  const [supplier, setSupplier] = useState(existingRecord?.supplier ?? 'Diageo Prestige')
  const [expectedDelivery, setExpectedDelivery] = useState(existingRecord ? dateInputValue(existingRecord.expectedDelivery) : '2026-08-31')
  const [receivingLocation, setReceivingLocation] = useState(existingRecord?.receivingLocation ?? 'Cold Storage')
  const [requestPurpose, setRequestPurpose] = useState(existingRecord && 'title' in existingRecord ? existingRecord.title : 'Main Bar replenishment')
  const [items, setItems] = useState<PurchaseItem[]>(lineItemsFromRecord(existingRecord))
  const [purchaseSaved, setPurchaseSaved] = useState(false)
  const nextItemId = Math.max(...items.map((item) => item.id), 0) + 1
  const subtotal = items.reduce((sum, item) => sum + itemTotal(item), 0)
  const pageTitle = mode === 'edit' ? 'Edit Purchase Order' : 'Create Purchase Order'
  const submitLabel = mode === 'edit' ? 'Save Purchase Order' : 'Create Purchase Order'

  function updateItem(itemId: number, changes: Partial<PurchaseItem>) {
    setItems(items.map((item) => item.id === itemId ? { ...item, ...changes } : item))
  }

  function setItemProduct(itemId: number, productId: string) {
    const product = activeProducts.find((candidate) => candidate.id === productId)

    updateItem(itemId, {
      productId,
      unitCost: product ? parseAmount(product.cost) : 0,
    })
  }

  return (
    <>
      <Link className="icon-button page-back-button" href="/procurement" aria-label="Back to procurement">
        <ArrowLeft />
      </Link>
      <PageHeader
        eyebrow="Supply Chain"
        title={pageTitle}
        description="Procure multiple products in one purchase order for the bar operation."
        action={<span className="shift-chip"><i /> {mode === 'edit' ? existingRecord?.status ?? 'Draft' : 'Draft'}</span>}
      />
      <div className="purchase-create-layout">
        <div className="purchase-create-main">
          <Panel title="Purchase Details" icon={PackagePlus}>
            <div className="purchase-form-grid">
              <label>
                Purchase Need
                <input value={requestPurpose} onChange={(event) => setRequestPurpose(event.target.value)} />
              </label>
              <label>
                Supplier
                <input value={supplier} onChange={(event) => setSupplier(event.target.value)} />
              </label>
              <label>
                Expected Delivery
                <input type="date" value={expectedDelivery} onChange={(event) => setExpectedDelivery(event.target.value)} />
              </label>
              <label>
                Receiving Location
                <select value={receivingLocation} onChange={(event) => setReceivingLocation(event.target.value)}>
                  <option>Cold Storage</option>
                  <option>Main Bar</option>
                </select>
              </label>
            </div>
          </Panel>
          <Panel
            title="Products to Procure"
            countLabel={`${items.length} ITEMS`}
            actions={
              <button
                className="action-button secondary"
                onClick={() => setItems([...items, nextPurchaseItem(nextItemId)])}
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
              {items.map((item) => (
                <div className="purchase-line-row" key={item.id}>
                  <select value={item.productId} onChange={(event) => setItemProduct(item.id, event.target.value)}>
                    {activeProducts.map((product) => (
                      <option key={product.id} value={product.id}>{product.name}</option>
                    ))}
                  </select>
                  <input value={item.quantity} onChange={(event) => updateItem(item.id, { quantity: Number(event.target.value) || 0 })} inputMode="numeric" />
                  <input value={item.unitCost.toLocaleString()} onChange={(event) => updateItem(item.id, { unitCost: parseAmount(event.target.value) })} inputMode="numeric" />
                  <strong>₦{itemTotal(item).toLocaleString()}</strong>
                  <button
                    aria-label="Remove purchase item"
                    className="remove-row-button"
                    disabled={items.length === 1}
                    onClick={() => setItems(items.filter((candidate) => candidate.id !== item.id))}
                    type="button"
                  >
                    <Trash2 />
                  </button>
                </div>
              ))}
            </div>
          </Panel>
        </div>
        <aside className="purchase-summary panel">
          <StatusBadge>{mode === 'edit' ? existingRecord?.status ?? 'DRAFT' : 'DRAFT'}</StatusBadge>
          <h2>Purchase Summary</h2>
          <div><span>Need</span><b>{requestPurpose}</b></div>
          <div><span>Supplier</span><b>{supplier}</b></div>
          <div><span>Receiving</span><b>{receivingLocation}</b></div>
          <div><span>Line Items</span><b>{items.length}</b></div>
          <div className="total"><span>Estimated Total</span><strong>₦{subtotal.toLocaleString()}</strong></div>
          <button className="action-button" onClick={() => setPurchaseSaved(true)} type="button"><Check /> {submitLabel}</button>
        </aside>
      </div>
      {purchaseSaved && (
        <div className="modal-backdrop" role="presentation">
          <div className="success-modal" role="dialog" aria-modal="true" aria-labelledby="purchase-success-title">
            <div className="success-icon">✓</div>
            <h2 id="purchase-success-title">{mode === 'edit' ? 'Purchase Order Saved' : 'Purchase Order Created Successfully'}</h2>
            <p>{mode === 'edit' ? 'The purchase order details have been updated.' : 'The purchase order has been created and is ready for procurement tracking.'}</p>
            <button className="action-button" onClick={() => setPurchaseSaved(false)} type="button">Done</button>
          </div>
        </div>
      )}
    </>
  )
}

'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useMemo, useState } from 'react'
import { ArrowRight, CheckCircle2, PackageCheck, Pencil, Plus, Search, XCircle } from 'lucide-react'
import { PageHeader } from '@/components/ui/page-header'
import { Panel } from '@/components/ui/panel'
import { ActionButton } from '@/components/ui/action-button'
import {
  approvedProcurementStatus,
  declinedProcurementStatus,
  getProcurementStatusOption,
  receivedProcurementStatus,
  type PurchaseOrderResponse,
} from '@/lib/api/procurement'
import {
  usePendingApprovalProcurementsQuery,
  useProcurementQuery,
  useProcurementsQuery,
  useUpdatePurchaseOrderStatusMutation,
} from '@/lib/query/procurement'
import { useProductsQuery } from '@/lib/query/products'

function formatMoney(value: number) {
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    maximumFractionDigits: 0,
  }).format(value)
}

function formatDate(value?: string) {
  if (!value) {
    return 'Not set'
  }

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return value
  }

  return new Intl.DateTimeFormat('en-NG', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date)
}

function formatAge(value?: string) {
  if (!value) {
    return 'New'
  }

  const createdDate = new Date(value)

  if (Number.isNaN(createdDate.getTime())) {
    return 'New'
  }

  const differenceInDays = Math.floor((Date.now() - createdDate.getTime()) / 86_400_000)

  if (differenceInDays <= 0) {
    return 'Today'
  }

  if (differenceInDays === 1) {
    return '1 day ago'
  }

  return `${differenceInDays} days ago`
}

function purchaseOrderTotal(order: PurchaseOrderResponse) {
  return order.items.reduce((sum, item) => sum + item.quantity * item.unitCost, 0)
}

function priorityFromDeliveryDate(value: string) {
  const deliveryDate = new Date(value)

  if (Number.isNaN(deliveryDate.getTime())) {
    return 'standard'
  }

  const differenceInDays = Math.ceil((deliveryDate.getTime() - Date.now()) / 86_400_000)

  return differenceInDays <= 2 ? 'urgent' : 'standard'
}

function procurementStatusLabel(status: string) {
  return getProcurementStatusOption(status)?.label ?? status.replaceAll('_', ' ')
}

function ProcurementStatusBadge({ status }: { status: string }) {
  const statusOption = getProcurementStatusOption(status)

  return (
    <span
      className="procurement-status-badge"
      style={statusOption
        ? {
            color: statusOption.color,
            backgroundColor: statusOption.backgroundColor,
            borderColor: statusOption.borderColor,
          }
        : undefined}
    >
      {procurementStatusLabel(status)}
    </span>
  )
}

function isPendingApproval(status: string) {
  return status.replaceAll(' ', '_').toUpperCase() === 'PENDING_APPROVAL'
}

function isApproved(status: string) {
  return status.replaceAll(' ', '_').toUpperCase() === 'APPROVED'
}

export function ProcurementView() {
  const router = useRouter()
  const [searchTerm, setSearchTerm] = useState('')
  const [page, setPage] = useState(0)
  const [selectedPurchaseOrderNumber, setSelectedPurchaseOrderNumber] = useState('')
  const [decisionModal, setDecisionModal] = useState<'approve' | 'decline' | 'receive' | null>(null)
  const procurementsQuery = useProcurementsQuery(page)
  const pendingApprovalQuery = usePendingApprovalProcurementsQuery()
  const procurementDetailQuery = useProcurementQuery(selectedPurchaseOrderNumber)
  const productsQuery = useProductsQuery()
  const procurementsPage = procurementsQuery.data
  const procurements = procurementsPage?.content ?? []
  const pendingApprovals = pendingApprovalQuery.data?.content ?? []
  const products = productsQuery.data?.content ?? []
  const filteredProcurements = useMemo(() => {
    const normalizedSearch = searchTerm.trim().toLowerCase()

    if (!normalizedSearch) {
      return procurements
    }

    return procurements.filter((order) =>
      [
        order.id,
        order.supplier,
        order.purchaseNeed,
        order.status,
        order.receivingLocation,
      ].some((value) => value.toLowerCase().includes(normalizedSearch)),
    )
  }, [procurements, searchTerm])
  const selectedSummary = procurements.find((order) => order.id === selectedPurchaseOrderNumber)
    ?? pendingApprovals.find((order) => order.id === selectedPurchaseOrderNumber)
  const selected = procurementDetailQuery.data ?? selectedSummary
  const selectedIsPendingApproval = selected ? isPendingApproval(selected.status) : false
  const selectedIsApproved = selected ? isApproved(selected.status) : false
  const updatePurchaseOrderStatusMutation = useUpdatePurchaseOrderStatusMutation({
    onSuccess: () => {
      setDecisionModal(null)
      router.refresh()
    },
  })

  useEffect(() => {
    if (selectedPurchaseOrderNumber) {
      return
    }

    const firstOrder = pendingApprovals[0] ?? procurements[0]

    if (firstOrder) {
      setSelectedPurchaseOrderNumber(firstOrder.id)
    }
  }, [pendingApprovals, procurements, selectedPurchaseOrderNumber])

  function productNameFromSku(productSku: string) {
    return products.find((product) => product.sku === productSku)?.name ?? productSku
  }

  function openDecisionModal(decision: 'approve' | 'decline' | 'receive') {
    updatePurchaseOrderStatusMutation.reset()
    setDecisionModal(decision)
  }

  function updateSelectedPurchaseOrderStatus() {
    if (!selected || !decisionModal) {
      return
    }

    updatePurchaseOrderStatusMutation.mutate({
      purchaseOrderNumber: selected.id,
      purchaseOrder: selected,
      status: decisionModal === 'approve'
        ? approvedProcurementStatus
        : decisionModal === 'decline' ? declinedProcurementStatus : receivedProcurementStatus,
    })
  }

  return (
    <>
      <PageHeader
        eyebrow="Supply Chain"
        title="Procurement"
        description="Manage supplier orders, purchase requests, and deliveries."
        action={<ActionButton href="/procurement/new"><Plus /> New Purchase Order</ActionButton>}
      />
      <div className="procurement-layout">
        <div className="procurement-main">
          <Panel title="Pending Requests" actions={<button className="text-button">View All</button>}>
            <div className="request-cards">
              {pendingApprovalQuery.isLoading && (
                <div className="table-empty">Loading pending procurement requests...</div>
              )}
              {pendingApprovalQuery.isError && (
                <div className="table-empty">Pending requests could not be loaded.</div>
              )}
              {!pendingApprovalQuery.isLoading && !pendingApprovalQuery.isError && pendingApprovals.length === 0 && (
                <div className="table-empty">There are no pending approval requests.</div>
              )}
              {pendingApprovals.map((request) => (
                <button
                  className={`request-card ${selectedPurchaseOrderNumber === request.id ? 'selected' : ''}`}
                  aria-current={selectedPurchaseOrderNumber === request.id ? 'true' : undefined}
                  key={request.id}
                  onClick={() => setSelectedPurchaseOrderNumber(request.id)}
                  type="button"
                >
                  <span className={`priority ${priorityFromDeliveryDate(request.expectedDelivery)}`}>
                    {priorityFromDeliveryDate(request.expectedDelivery).toUpperCase()}
                  </span>
                  <time>{formatAge(request.createdAt)}</time>
                  <h3>{request.purchaseNeed}</h3>
                  <p>Supplier: {request.supplier}</p>
                  <p>Owner ID: {request.ownerId}</p>
                  <footer>{request.items.length} Items <ArrowRight /></footer>
                </button>
              ))}
            </div>
          </Panel>
          <Panel
            title="Purchase Orders"
            actions={
              <label className="table-search">
                <Search />
                <input
                  placeholder="Search orders..."
                  value={searchTerm}
                  onChange={(event) => {
                    setSearchTerm(event.target.value)
                    setPage(0)
                  }}
                />
              </label>
            }
          >
            <div className="procurement-orders-scroll">
              <div className="table-head orders-head">
                <span>PO NUMBER</span>
                <span>SUPPLIER</span>
                <span>DATE</span>
                <span>TOTAL</span>
                <span>STATUS</span>
              </div>
              {procurementsQuery.isLoading && (
                <div className="table-empty">Loading purchase orders...</div>
              )}
              {procurementsQuery.isError && (
                <div className="table-empty">Purchase orders could not be loaded.</div>
              )}
              {!procurementsQuery.isLoading && !procurementsQuery.isError && filteredProcurements.length === 0 && (
                <div className="table-empty">No purchase orders match your search.</div>
              )}
              {filteredProcurements.map((order) => (
                <div
                  className={`order-row ${selectedPurchaseOrderNumber === order.id ? 'selected' : ''}`}
                  aria-current={selectedPurchaseOrderNumber === order.id ? 'true' : undefined}
                  key={order.id}
                >
                  <button className="po-number" onClick={() => setSelectedPurchaseOrderNumber(order.id)} type="button">{order.id}</button>
                  <span>{order.supplier}</span>
                  <span>{formatDate(order.createdAt)}</span>
                  <span>{formatMoney(purchaseOrderTotal(order))}</span>
                  <ProcurementStatusBadge status={order.status} />
                </div>
              ))}
            </div>
            <div className="table-footer">
              Showing {procurementsPage && filteredProcurements.length ? procurementsPage.page * procurementsPage.size + 1 : 0}-{procurementsPage ? procurementsPage.page * procurementsPage.size + filteredProcurements.length : 0} of {procurementsPage?.totalElements ?? 0} purchase orders
              <span>
                <button disabled={!procurementsPage || procurementsPage.first} onClick={() => setPage(Math.max(0, page - 1))}>Prev</button>
                <button disabled={!procurementsPage || procurementsPage.last} onClick={() => setPage(page + 1)}>Next</button>
              </span>
            </div>
          </Panel>
        </div>
        <aside className="panel order-detail">
          {!selected && (
            <div className="table-empty">Select a purchase order to view its details.</div>
          )}
          {selected && (
            <>
              <div className="purchase-order-detail-hero">
                <div>
                  <span>Purchase Order</span>
                  <strong>{selected.id}</strong>
                  <p>{selected.purchaseNeed}</p>
                </div>
                {selectedIsPendingApproval && (
                  <Link className="purchase-order-edit-link" href={`/procurement/${encodeURIComponent(selected.id)}/edit`}>
                    <Pencil /> Edit
                  </Link>
                )}
              </div>
              <div className="purchase-order-detail-grid">
                <div>
                  <span>Supplier</span>
                  <strong>{selected.supplier}</strong>
                </div>
                <div>
                  <span>Expected Delivery</span>
                  <strong>{formatDate(selected.expectedDelivery)}</strong>
                </div>
                <div>
                  <span>Receiving Location</span>
                  <strong>{selected.receivingLocation}</strong>
                </div>
                <div>
                  <span>Created</span>
                  <strong>{formatDate(selected.createdAt)}</strong>
                </div>
                <div>
                  <span>Last Updated</span>
                  <strong>{formatDate(selected.updatedAt)}</strong>
                </div>
              </div>
              {procurementDetailQuery.isLoading && (
                <div className="table-empty">Loading order details...</div>
              )}
              {procurementDetailQuery.isError && (
                <div className="table-empty">Order detail could not be loaded. Showing the list summary instead.</div>
              )}
              <h3>Line Items ({selected.items.length})</h3>
              <div className="line-items-scroll">
                {selected.items.map((item) => {
                  const lineTotal = item.quantity * item.unitCost

                  return (
                    <div className="line-item" key={`${selected.id}-${item.productSku}`}>
                      <div>{productNameFromSku(item.productSku)}</div>
                      <small>Qty: {item.quantity}</small>
                      <strong>{formatMoney(lineTotal)}</strong>
                    </div>
                  )
                })}
              </div>
              <div className="detail-total">
                <span>Total Amount</span>
                <strong>{formatMoney(purchaseOrderTotal(selected))}</strong>
              </div>
              <div className="detail-buttons">
                {selectedIsPendingApproval && (
                  <button className="action-button approve-action" onClick={() => openDecisionModal('approve')} type="button">
                    <CheckCircle2 /> Approve
                  </button>
                )}
                {selectedIsPendingApproval && (
                  <button className="action-button decline-action" onClick={() => openDecisionModal('decline')} type="button">
                    <XCircle /> Decline
                  </button>
                )}
                {selectedIsApproved && (
                  <button className="action-button" onClick={() => openDecisionModal('receive')} type="button">
                    <PackageCheck /> Mark Received
                  </button>
                )}
              </div>
            </>
          )}
        </aside>
      </div>
      {selected && decisionModal && (
        <div className="modal-backdrop" role="presentation">
          <div className="success-modal" role="dialog" aria-modal="true" aria-labelledby="procurement-decision-title">
            <div className={decisionModal === 'decline' ? 'failure-icon' : 'success-icon'}>
              {decisionModal === 'decline' ? 'X' : '✓'}
            </div>
            <h2 id="procurement-decision-title">
              {decisionModal === 'approve'
                ? 'Approve Purchase Order'
                : decisionModal === 'decline' ? 'Decline Purchase Order' : 'Mark Purchase Order Received'}
            </h2>
            <p>
              {decisionModal === 'approve'
                ? `${selected.id} will be approved and can move forward for supplier fulfilment.`
                : decisionModal === 'decline'
                  ? `${selected.id} will be declined and should not proceed to receiving.`
                  : `${selected.id} will be marked as received after the stock items are confirmed.`}
            </p>
            {updatePurchaseOrderStatusMutation.isError && (
              <p className="modal-error">The procurement status could not be updated. Please try again.</p>
            )}
            <div className="modal-actions">
              <button
                className="action-button secondary"
                disabled={updatePurchaseOrderStatusMutation.isPending}
                onClick={() => setDecisionModal(null)}
                type="button"
              >
                Cancel
              </button>
              <button
                className={`action-button ${decisionModal === 'approve' || decisionModal === 'receive' ? 'approve-action' : 'decline-action'}`}
                disabled={updatePurchaseOrderStatusMutation.isPending}
                onClick={updateSelectedPurchaseOrderStatus}
                type="button"
              >
                {decisionModal === 'decline' ? <XCircle /> : decisionModal === 'receive' ? <PackageCheck /> : <CheckCircle2 />}
                {updatePurchaseOrderStatusMutation.isPending
                  ? 'Updating...'
                  : decisionModal === 'approve' ? 'Approve' : decisionModal === 'decline' ? 'Decline' : 'Mark Received'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

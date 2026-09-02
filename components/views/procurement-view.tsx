'use client'

import { useState } from 'react'
import { ArrowRight, Plus, Search } from 'lucide-react'
import { PageHeader } from '@/components/ui/page-header'
import { Panel } from '@/components/ui/panel'
import { StatusBadge } from '@/components/ui/status-badge'
import { ActionButton } from '@/components/ui/action-button'
import { orders, procurementRequests } from '@/lib/data'
import type { Order, ProcurementRequest } from '@/lib/types'

type ProcurementDetail = Order | ProcurementRequest

function getDetailId(detail: ProcurementDetail) {
  return 'po' in detail ? detail.po : detail.id
}

export function ProcurementView() {
  const [selected, setSelected] = useState<ProcurementDetail>(orders[1])
  const selectedId = getDetailId(selected)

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
              {procurementRequests.map((request) => (
                <button
                  className={`request-card ${selectedId === request.id ? 'selected' : ''}`}
                  key={request.id}
                  onClick={() => setSelected(request)}
                  type="button"
                >
                  <span className={`priority ${request.priority}`}>{request.priority.toUpperCase()}</span>
                  <time>{request.age}</time>
                  <h3>{request.title}</h3>
                  <p>Requested by: {request.requester}</p>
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
                <input placeholder="Search orders..." />
              </label>
            }
          >
            <div className="table-head orders-head">
              <span>PO NUMBER</span>
              <span>SUPPLIER</span>
              <span>DATE</span>
              <span>TOTAL</span>
              <span>STATUS</span>
            </div>
            {orders.map((order) => (
              <div
                className={`order-row ${selectedId === order.po ? 'selected' : ''}`}
                key={order.po}
              >
                <button className="po-number" onClick={() => setSelected(order)} type="button">{order.po}</button>
                <span>{order.supplier}</span>
                <span>{order.date}</span>
                <span>{order.total}</span>
                <StatusBadge>{order.status}</StatusBadge>
              </div>
            ))}
          </Panel>
        </div>
        <aside className="panel order-detail">
          <div className="detail-top">
            <StatusBadge>{selected.status}</StatusBadge>
            <span>⋮</span>
          </div>
          <h2>{'po' in selected ? `Order ${selected.po}` : selected.title}</h2>
          <p>{selected.supplier} · {selected.date}</p>
          <div className="delivery">
            <span>Expected Delivery<strong>{selected.expectedDelivery}</strong></span>
            <span>Receiving Location<strong>{selected.receivingLocation}</strong></span>
          </div>
          <h3>Line Items ({selected.items.length})</h3>
          <div className="line-items-scroll">
            {selected.items.map((item) => (
              <div className="line-item" key={`${selectedId}-${item.code}`}>
                <span>{item.code}</span>
                <div>{item.name}<small>Qty: {item.qty} · {item.unitPrice}/ea</small></div>
                <strong>{item.price}</strong>
              </div>
            ))}
          </div>
          <div className="detail-total">
            <span>Total Amount</span>
            <strong>{selected.total}</strong>
          </div>
          <div className="detail-buttons">
            <ActionButton href={`/procurement/${selectedId.replace('#', '')}/edit`} variant="secondary">Edit Order</ActionButton>
            <ActionButton>Mark Received</ActionButton>
          </div>
        </aside>
      </div>
    </>
  )
}

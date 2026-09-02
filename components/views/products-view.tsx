'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Plus, Search } from 'lucide-react'
import { PageHeader } from '@/components/ui/page-header'
import { Panel } from '@/components/ui/panel'
import { ActionButton } from '@/components/ui/action-button'
import { StatusBadge } from '@/components/ui/status-badge'
import { products, productImage } from '@/lib/data'

export function ProductsView() {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('All Categories')
  const [status, setStatus] = useState('All Statuses')
  const [menu, setMenu] = useState<string | null>(null)

  const filtered = products.filter((product) =>
    (category === 'All Categories' || product.category === category) &&
    (status === 'All Statuses' || product.status === status) &&
    `${product.name} ${product.category}`.toLowerCase().includes(query.toLowerCase())
  )

  return (
    <>
      <PageHeader
        eyebrow="Catalog"
        title="Product Catalog"
        description="Manage inventory items, pricing, and product categories."
        action={<ActionButton href="/products/new"><Plus /> Add Product</ActionButton>}
      />
      <Panel title="">
        <div className="product-catalog">
          <div className="inventory-toolbar">
            <label className="table-search">
              <Search />
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Filter products..." />
            </label>
            <label className="catalog-filter">
              Category:
              <select value={category} onChange={(e) => setCategory(e.target.value)}>
                <option>All Categories</option>
                <option>Spirits</option>
                <option>Champagne</option>
                <option>Wine</option>
                <option>Mixers</option>
              </select>
            </label>
            <label className="catalog-filter">
              Status:
              <select value={status} onChange={(e) => setStatus(e.target.value)}>
                <option>All Statuses</option>
                <option>Active</option>
                <option>Disabled</option>
              </select>
            </label>
          </div>
          <div className="table-head product-head">
            <span>IMAGE</span>
            <span>PRODUCT ID</span>
            <span>PRODUCT NAME</span>
            <span>CATEGORY</span>
            <span>COST (₦)</span>
            <span>SELLING (₦)</span>
            <span>STATUS</span>
            <span>ACTIONS</span>
          </div>
          {filtered.map((product) => (
            <div className="product-row" key={product.id}>
              <Link className="row-click" href="/products/PRD-1042">
                <div className="catalog-thumb">
                  <img src={productImage} alt="BUVEN product" />
                </div>
                <span>{product.id}</span>
                <strong>{product.name}</strong>
                <span className={`category-badge category-${product.category.toLowerCase().replaceAll(' ', '-')}`}>
                  {product.category}
                </span>
                <span>{product.cost}</span>
                <strong className="amber-text">{product.selling}</strong>
                <StatusBadge>{product.status}</StatusBadge>
              </Link>
              <div className="action-menu-wrap">
                <button
                  className="more product-more"
                  aria-label={`Actions for ${product.name}`}
                  onClick={() => setMenu(menu === product.id ? null : product.id)}
                >
                  •••
                </button>
                {menu === product.id && (
                  <div className="product-action-menu" role="menu" aria-label={`Actions for ${product.name}`}>
                    <Link href="/products/PRD-1042" role="menuitem">View Details</Link>
                    <Link href="/products/PRD-1042" role="menuitem">Edit Product</Link>
                    <label className="menu-switch-row" role="menuitem">
                      <span>Disable Product</span>
                      <input className="switch-input" type="checkbox" aria-label={`Disable ${product.name}`} />
                      <span className="menu-switch" />
                    </label>
                  </div>
                )}
              </div>
            </div>
          ))}
          <div className="table-footer">
            Showing 1–{filtered.length} of 128 items
            <span><button disabled>Prev</button><button>Next</button></span>
          </div>
        </div>
      </Panel>
    </>
  )
}

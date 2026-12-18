'use client'

import { Dialog } from '@base-ui/react/dialog'
import { useEffect, useState } from 'react'
import type { CSSProperties } from 'react'
import Link from 'next/link'
import { createPortal } from 'react-dom'
import { Plus, Search } from 'lucide-react'
import { PageHeader } from '@/components/ui/page-header'
import { Panel } from '@/components/ui/panel'
import { ActionButton } from '@/components/ui/action-button'
import { StatusBadge } from '@/components/ui/status-badge'
import { ProductRowsSkeleton } from '@/components/skeletons/product-rows-skeleton'
import {
  type ProductCategory,
  type ProductResponse,
} from '@/lib/api/products'
import { useCategoriesQuery } from '@/lib/query/categories'
import { useAuthSessionQuery } from '@/lib/query/auth-session'
import { useProductsQuery, useUpdateProductStatusMutation } from '@/lib/query/products'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

function money(value: number) {
  return new Intl.NumberFormat('en-NG', {
    maximumFractionDigits: 0,
    minimumFractionDigits: 0,
  }).format(value)
}

function productStatus(product: ProductResponse) {
  return product.active ? 'Active' : 'Disabled'
}

function productDisplayId(sku: string) {
  return sku.split('-').at(-1) ?? sku
}

function categoryBadgeStyle(color: string): CSSProperties {
  const categoryColor = color || '#2563EB'

  return {
    color: categoryColor,
    backgroundColor: `${categoryColor}14`,
    borderColor: `${categoryColor}40`,
  }
}

type CategoryFilter = ProductCategory | 'all'
type StatusFilter = `${ProductResponse['active']}` | 'all'
type StatusFeedback = {
  tone: 'success' | 'failure'
  title: string
  message: string
} | null

function categoryFilterLabel(value: CategoryFilter) {
  return value === 'all' ? 'All Categories' : value
}

function statusFilterLabel(value: StatusFilter) {
  if (value === 'all') {
    return 'All Statuses'
  }

  return value === 'true' ? 'Active' : 'Disabled'
}

export function ProductsView() {
  const authSessionQuery = useAuthSessionQuery()
  const isAdmin = authSessionQuery.data?.isAdmin ?? false
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<CategoryFilter>('all')
  const [status, setStatus] = useState<StatusFilter>('all')
  const [menu, setMenu] = useState<string | null>(null)
  const [page, setPage] = useState(0)
  const [menuPosition, setMenuPosition] = useState<CSSProperties | null>(null)
  const [statusFeedback, setStatusFeedback] = useState<StatusFeedback>(null)
  const categoriesQuery = useCategoriesQuery()
  const categoryOptions = categoriesQuery.data ?? []
  const productsQuery = useProductsQuery(page)
  const updateProductStatusMutation = useUpdateProductStatusMutation({
    onSuccess: (product) => {
      setMenu(null)
      setMenuPosition(null)
      setStatusFeedback({
        tone: 'success',
        title: 'Product Status Updated',
        message: `${product.name} has been ${product.active ? 'enabled' : 'disabled'} successfully.`,
      })
    },
    onError: (_error, variables) => {
      setStatusFeedback({
        tone: 'failure',
        title: 'Status Update Failed',
        message: `We could not ${variables.active ? 'enable' : 'disable'} this product right now. Please try again.`,
      })
    },
  })
  const productsPage = productsQuery.data
  const products = productsPage?.content ?? []

  useEffect(() => {
    if (!menu) {
      return
    }

    function closeMenu() {
      setMenu(null)
      setMenuPosition(null)
    }

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        closeMenu()
      }
    }

    window.addEventListener('resize', closeMenu)
    window.addEventListener('scroll', closeMenu, true)
    window.addEventListener('keydown', closeOnEscape)

    return () => {
      window.removeEventListener('resize', closeMenu)
      window.removeEventListener('scroll', closeMenu, true)
      window.removeEventListener('keydown', closeOnEscape)
    }
  }, [menu])

  function toggleActionMenu(productId: string, target: HTMLElement) {
    if (menu === productId) {
      setMenu(null)
      setMenuPosition(null)
      return
    }

    const rect = target.getBoundingClientRect()
    const menuWidth = 190

    setMenu(productId)
    setMenuPosition({
      position: 'fixed',
      top: rect.bottom + 6,
      left: Math.max(12, Math.min(rect.right - menuWidth, window.innerWidth - menuWidth - 12)),
      zIndex: 1000,
    })
  }

  function updateProductStatus(sku: string, active: boolean) {
    updateProductStatusMutation.mutate({ sku, active })
  }

  const filtered = products.filter((product) =>
    (category === 'all' || product.category.trim().toUpperCase() === category) &&
    (status === 'all' || product.active === (status === 'true')) &&
    `${product.name} ${product.category} ${product.sku}`.toLowerCase().includes(query.toLowerCase())
  )

  return (
    <>
      <PageHeader
        eyebrow="Catalog"
        title="Product Catalog"
        description="Manage inventory items, pricing, and product categories."
        action={isAdmin ? <ActionButton href="/products/new"><Plus /> Add Product</ActionButton> : undefined}
      />
      <Panel title="">
        <div className="product-catalog">
          <div className="inventory-toolbar">
            <label className="table-search">
              <Search />
              <input value={query} onChange={(e) => { setQuery(e.target.value); setPage(0) }} placeholder="Filter products..." />
            </label>
            <div className="catalog-filters">
              <label className="catalog-filter">
                Category:
                <Select<CategoryFilter>
                  value={category}
                  onValueChange={(value) => { setCategory(value ?? 'all'); setPage(0) }}
                  itemToStringLabel={categoryFilterLabel}
                >
                  <SelectTrigger aria-label="Filter products by category">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Categories</SelectItem>
                    {categoryOptions.map((option) => (
                      <SelectItem key={option.id} value={option.name}>
                        {option.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </label>
              <label className="catalog-filter">
                Status:
                <Select<StatusFilter>
                  value={status}
                  onValueChange={(value) => { setStatus(value ?? 'all'); setPage(0) }}
                  itemToStringLabel={statusFilterLabel}
                >
                  <SelectTrigger aria-label="Filter products by status">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Statuses</SelectItem>
                    <SelectItem value="true">Active</SelectItem>
                    <SelectItem value="false">Disabled</SelectItem>
                  </SelectContent>
                </Select>
              </label>
            </div>
          </div>
          <div className={`table-head product-head${isAdmin ? '' : ' product-no-actions'}`}>
            <span>IMAGE</span>
            <span>PRODUCT ID</span>
            <span>PRODUCT NAME</span>
            <span>CATEGORY</span>
            <span>COST (₦)</span>
            <span>SELLING (₦)</span>
            <span>STATUS</span>
            {isAdmin && <span>ACTIONS</span>}
          </div>
          {productsQuery.isLoading && (
            <ProductRowsSkeleton showActions={isAdmin} />
          )}
          {productsQuery.isError && (
            <div className="table-empty">
              Products could not be loaded. Please check the backend service and try again.
            </div>
          )}
          {productsQuery.isSuccess && filtered.length === 0 && (
            <div className="table-empty">No products match the current filters.</div>
          )}
          {productsQuery.isSuccess && filtered.map((product) => (
            <div className={`product-row${isAdmin ? '' : ' product-row-no-actions'}`} key={product.id}>
              <Link className="row-click" href={`/products/${encodeURIComponent(product.sku)}`}>
                <div className="catalog-thumb">
                  <img src={product.productImageUrl} alt={product.name} />
                </div>
                <span>{productDisplayId(product.sku)}</span>
                <strong>{product.name}</strong>
                <span className="category-badge" style={categoryBadgeStyle(product.categoryColor)}>
                  {product.category}
                </span>
                <span>{money(product.costPrice)}</span>
                <strong className="amber-text">{money(product.sellingPrice)}</strong>
                <StatusBadge>{productStatus(product)}</StatusBadge>
              </Link>
              {isAdmin && <div className="action-menu-wrap">
                <button
                  className="more product-more"
                  aria-label={`Actions for ${product.name}`}
                  onClick={(event) => toggleActionMenu(product.id, event.currentTarget)}
                >
                  •••
                </button>
                {menu === product.id && menuPosition && typeof document !== 'undefined' && createPortal(
                  <div className="product-action-menu" style={menuPosition} role="menu" aria-label={`Actions for ${product.name}`}>
                    <Link href={`/products/${encodeURIComponent(product.sku)}`} role="menuitem">View Details</Link>
                    <Link href={`/products/${encodeURIComponent(product.sku)}/edit`} role="menuitem">Edit Product</Link>
                    <label className="menu-switch-row" role="menuitem">
                      <span>{product.active ? 'Disable Product' : 'Enable Product'}</span>
                      <input
                        className="switch-input"
                        type="checkbox"
                        aria-label={`${product.active ? 'Disable' : 'Enable'} ${product.name}`}
                        checked={product.active}
                        disabled={
                          updateProductStatusMutation.isPending &&
                          updateProductStatusMutation.variables?.sku === product.sku
                        }
                        onChange={(event) => updateProductStatus(product.sku, event.currentTarget.checked)}
                      />
                      <span className="menu-switch" />
                    </label>
                  </div>,
                  document.body
                )}
              </div>}
            </div>
          ))}
          <div className="table-footer">
            Showing {productsPage && filtered.length ? productsPage.page * productsPage.size + 1 : 0}-{productsPage ? productsPage.page * productsPage.size + filtered.length : 0} of {productsPage?.totalElements ?? 0} items
            <span>
              <button disabled={!productsPage || productsPage.first} onClick={() => setPage(Math.max(0, page - 1))}>Prev</button>
              <button disabled={!productsPage || productsPage.last} onClick={() => setPage(page + 1)}>Next</button>
            </span>
          </div>
        </div>
      </Panel>
      <Dialog.Root open={Boolean(statusFeedback)} onOpenChange={(open) => { if (!open) setStatusFeedback(null) }}>
        <Dialog.Portal>
          <Dialog.Backdrop className="modal-backdrop">
            <Dialog.Popup className="success-modal">
              <div className={statusFeedback?.tone === 'success' ? 'success-icon' : 'failure-icon'}>
                {statusFeedback?.tone === 'success' ? '✓' : 'X'}
              </div>
              <Dialog.Title>{statusFeedback?.title}</Dialog.Title>
              <Dialog.Description>{statusFeedback?.message}</Dialog.Description>
              <Dialog.Close className="action-button" type="button">
                OK
              </Dialog.Close>
            </Dialog.Popup>
          </Dialog.Backdrop>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  )
}

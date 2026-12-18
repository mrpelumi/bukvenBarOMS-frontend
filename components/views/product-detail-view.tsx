'use client'

import { ArrowLeft, FileText, Package, SlidersHorizontal, WalletCards, Circle as CircleHelp } from 'lucide-react'
import type { CSSProperties } from 'react'
import Link from 'next/link'
import { PageHeader } from '@/components/ui/page-header'
import { Panel } from '@/components/ui/panel'
import { StatusBadge } from '@/components/ui/status-badge'
import { ActionButton } from '@/components/ui/action-button'
import { ProductDetailSkeleton } from '@/components/skeletons/product-detail-skeleton'
import { productImage } from '@/lib/data'
import { useAuthSessionQuery } from '@/lib/query/auth-session'
import { useProductQuery } from '@/lib/query/products'

function money(value: number) {
  return new Intl.NumberFormat('en-NG', {
    maximumFractionDigits: 0,
    minimumFractionDigits: 0,
  }).format(value)
}

function categoryBadgeStyle(color: string): CSSProperties {
  const categoryColor = color || '#2563EB'

  return {
    color: categoryColor,
    backgroundColor: `${categoryColor}14`,
    borderColor: `${categoryColor}40`,
  }
}

export function ProductDetailView({ sku }: { sku: string }) {
  const authSessionQuery = useAuthSessionQuery()
  const isAdmin = authSessionQuery.data?.isAdmin ?? false
  const productQuery = useProductQuery(sku)
  const product = productQuery.data

  if (productQuery.isLoading) {
    return <ProductDetailSkeleton showActions={isAdmin} />
  }

  return (
    <>
      <Link className="icon-button page-back-button" href="/products" aria-label="Back to products">
        <ArrowLeft />
      </Link>
      <PageHeader
        eyebrow="Catalog"
        title={product?.name ?? 'Product Details'}
        description="View and manage product information, pricing, and inventory rules."
        action={isAdmin ? <ActionButton href={`/products/${encodeURIComponent(sku)}/edit`}><FileText /> Update Product</ActionButton> : undefined}
      />
      {productQuery.isError && (
        <div className="table-empty">
          Product details could not be loaded. Please check the SKU and try again.
        </div>
      )}
      {productQuery.isSuccess && product && (
      <div className="product-detail-layout">
        <div className="product-detail-main">
          <Panel title="Basic Information" icon={CircleHelp}>
            <div className="detail-card">
              <div className="detail-fields">
                <div className="read-only-field">
                  <span>PRODUCT NAME</span>
                  <strong>{product.name}</strong>
                </div>
                <div className="read-only-field">
                  <span>SKU</span>
                  <strong>{product.sku}</strong>
                </div>
                <div className="read-only-field wide">
                  <span>DESCRIPTION</span>
                  <p>{product.description || 'No description has been added for this product.'}</p>
                </div>
              </div>
            </div>
          </Panel>
          <Panel title="Categorization" icon={SlidersHorizontal}>
            <div className="detail-card">
              <div className="detail-fields three">
                <div className="read-only-field">
                  <span>CATEGORY</span>
                  <strong>
                    <span className="category-badge" style={categoryBadgeStyle(product.categoryColor)}>
                      {product.category.trim().toUpperCase()}
                    </span>
                  </strong>
                </div>
                <div className="read-only-field"><span>BRAND</span><strong>{product.brand}</strong></div>
                <div className="read-only-field"><span>UNIT OF MEASURE</span><strong>{product.unitOfPrice}</strong></div>
              </div>
            </div>
          </Panel>
          <Panel title="Inventory Rules" icon={SlidersHorizontal}>
            <div className="pricing-card inventory-rules-card">
              <div className="rule-row">MIN STOCK LEVEL <b>{product.minStockLevel}</b></div>
              <div className="rule-row warning">REORDER LEVEL <b>{product.reorderLevel}</b></div>
              <div className="rule-row">MAX STOCK LEVEL <b>{product.maxStockLevel}</b></div>
            </div>
          </Panel>
        </div>
        <aside className="product-detail-side">
          <Panel title="Product Visual" icon={Package}>
            <div className="visual-card">
              <img src={product.productImageUrl || productImage} alt={`${product.name} product visual`} />
            </div>
          </Panel>
          <Panel title="Pricing" icon={WalletCards}>
            <div className="pricing-card">
              <StatusBadge>{product.active ? 'ACTIVE' : 'DISABLED'}</StatusBadge>
              <small>COST PRICE (NGN)</small>
              <strong>₦{money(product.costPrice)}</strong>
              <small>SELLING PRICE (NGN)</small>
              <strong className="amber-text">₦{money(product.sellingPrice)}</strong>
            </div>
          </Panel>
        </aside>
      </div>
      )}
    </>
  )
}

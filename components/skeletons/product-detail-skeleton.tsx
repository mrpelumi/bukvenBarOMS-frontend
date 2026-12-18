import { ArrowLeft, Circle as CircleHelp, Package, SlidersHorizontal, WalletCards } from 'lucide-react'
import Link from 'next/link'
import { PageHeader } from '@/components/ui/page-header'
import { Panel } from '@/components/ui/panel'

function DetailFieldSkeleton({ wide = false }: { wide?: boolean }) {
  return (
    <div className={`read-only-field product-detail-skeleton-field${wide ? ' wide' : ''}`} aria-hidden="true">
      <span className="product-skeleton product-detail-skeleton-label" />
      <span className="product-skeleton product-detail-skeleton-value" />
    </div>
  )
}

export function ProductDetailSkeleton({ showActions = false }: { showActions?: boolean }) {
  return (
    <div role="status" aria-label="Loading product details">
      <Link className="icon-button page-back-button" href="/products" aria-label="Back to products">
        <ArrowLeft />
      </Link>
      <PageHeader
        eyebrow="Catalog"
        title="Product Details"
        description="View and manage product information, pricing, and inventory rules."
        action={showActions ? <span className="product-skeleton product-detail-skeleton-button" aria-hidden="true" /> : undefined}
      />
      <div className="product-detail-layout product-detail-skeleton-layout" aria-hidden="true">
        <div className="product-detail-main">
          <Panel title="Basic Information" icon={CircleHelp}>
            <div className="detail-card">
              <div className="detail-fields">
                <DetailFieldSkeleton />
                <DetailFieldSkeleton />
                <DetailFieldSkeleton wide />
              </div>
            </div>
          </Panel>
          <Panel title="Categorization" icon={SlidersHorizontal}>
            <div className="detail-card">
              <div className="detail-fields three">
                <DetailFieldSkeleton />
                <DetailFieldSkeleton />
                <DetailFieldSkeleton />
              </div>
            </div>
          </Panel>
          <Panel title="Inventory Rules" icon={SlidersHorizontal}>
            <div className="pricing-card inventory-rules-card product-detail-skeleton-rules">
              <span className="product-skeleton product-detail-skeleton-rule" />
              <span className="product-skeleton product-detail-skeleton-rule" />
              <span className="product-skeleton product-detail-skeleton-rule" />
            </div>
            ;l 
          </Panel>
        </div>
        <aside className="product-detail-side">
          <Panel title="Product Visual" icon={Package}>
            <div className="visual-card product-detail-skeleton-visual">
              <span className="product-skeleton" />
            </div>
          </Panel>
          <Panel title="Pricing" icon={WalletCards}>
            <div className="pricing-card product-detail-skeleton-pricing">
              <span className="product-skeleton product-detail-skeleton-badge" />
              <span className="product-skeleton product-detail-skeleton-label" />
              <span className="product-skeleton product-detail-skeleton-amount" />
              <span className="product-skeleton product-detail-skeleton-label" />
              <span className="product-skeleton product-detail-skeleton-amount" />
            </div>
          </Panel>  qwe
        </aside>
      </div>
      <span className="sr-only">Loading product details…</span>
    </div>
  )
}

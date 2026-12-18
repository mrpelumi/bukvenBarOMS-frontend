import { ArrowLeft } from 'lucide-react'
import Link from 'next/link'
import { PageHeader } from '@/components/ui/page-header'
import { Panel } from '@/components/ui/panel'

function Placeholder({ className = '' }: { className?: string }) {
  return <span className={`product-skeleton ${className}`} aria-hidden="true" />
}

export function ProductFormSkeleton({ mode }: { mode: 'create' | 'edit' }) {
  const isEdit = mode === 'edit'

  return (
    <div role="status" aria-label={isEdit ? 'Loading product editor' : 'Loading new product form'}>
      <Link className="icon-button page-back-button" href="/products" aria-label="Back to products">
        <ArrowLeft />
      </Link>
      <PageHeader
        eyebrow="Catalog"
        title={isEdit ? 'Update Product' : 'Add Product'}
        description={isEdit
          ? 'Update product pricing, stock rules, brand, description, and status.'
          : 'Add a product to the catalog.'}
        action={isEdit ? <Placeholder className="product-form-skeleton-toggle" /> : undefined}
      />
      <Panel title="">
        <div className="new-product-form product-form-skeleton" aria-hidden="true">
          <div className="upload-grid">
            <Placeholder className="product-form-skeleton-image" />
            <div className="form-stack">
              <Placeholder className="product-form-skeleton-input" />
              <Placeholder className="product-form-skeleton-input" />
            </div>
          </div>
          <Placeholder className="product-form-skeleton-description" />
          <div className="new-product-columns">
            <div>
              <Placeholder className="product-form-skeleton-heading" />
              <Placeholder className="product-form-skeleton-input" />
              <Placeholder className="product-form-skeleton-input" />
              <Placeholder className="product-form-skeleton-input" />
            </div>
            <div>
              <Placeholder className="product-form-skeleton-heading" />
              <div className="two-fields">
                <Placeholder className="product-form-skeleton-input" />
                <Placeholder className="product-form-skeleton-input" />
                <Placeholder className="product-form-skeleton-input" />
                <Placeholder className="product-form-skeleton-input" />
              </div>
              <Placeholder className="product-form-skeleton-input" />
            </div>
          </div>
          <div className="form-actions">
            <Placeholder className="product-form-skeleton-button" />
            <Placeholder className="product-form-skeleton-button" />
          </div>
        </div>
      </Panel>
      <span className="sr-only">Loading product form…</span>
    </div>
  )
}

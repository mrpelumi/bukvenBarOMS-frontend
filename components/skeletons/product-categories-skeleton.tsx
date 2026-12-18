import { PageHeader } from '@/components/ui/page-header'
import { Panel } from '@/components/ui/panel'

function Placeholder({ className = '' }: { className?: string }) {
  return <span className={`product-skeleton ${className}`} aria-hidden="true" />
}

export function ProductCategoriesSkeleton() {
  return (
    <div role="status" aria-label="Loading product categories">
      <PageHeader
        eyebrow="Catalog"
        title="Product Categories"
        description="Create and manage the categories available when adding products."
        action={<Placeholder className="product-skeleton-add" />}
      />
      <Panel title="Categories">
        <Placeholder className="product-categories-skeleton-note" />
        <div className="category-manager-grid product-categories-skeleton-grid" aria-hidden="true">
          {Array.from({ length: 6 }, (_, index) => (
            <div className="category-card product-categories-skeleton-card" key={index}>
              <div className="category-name-cell">
                <Placeholder className="product-categories-skeleton-dot" />
                <div className="category-name-content">
                  <Placeholder className="product-categories-skeleton-name" />
                  <Placeholder className="product-categories-skeleton-id" />
                </div>
              </div>
              <div className="category-card-meta">
                <div className="category-card-field"><Placeholder className="product-categories-skeleton-label" /><Placeholder className="product-categories-skeleton-value" /></div>
                <div className="category-card-field"><Placeholder className="product-categories-skeleton-label" /><Placeholder className="product-categories-skeleton-value" /></div>
              </div>
              <div className="category-card-bottom">
                <Placeholder className="product-categories-skeleton-badge" />
                <Placeholder className="product-categories-skeleton-button" />
              </div>
            </div>
          ))}
        </div>
      </Panel>
      <span className="sr-only">Loading product categories…</span>
    </div>
  )
}

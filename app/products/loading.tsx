import { AppShell } from '@/components/layout/app-shell'
import { Panel } from '@/components/ui/panel'
import { PageHeader } from '@/components/ui/page-header'
import { ProductRowsSkeleton } from '@/components/skeletons/product-rows-skeleton'

export default function ProductsLoading() {
  return (
    <AppShell>
      <PageHeader
        eyebrow="Catalog"
        title="Product Catalog"
        description="Manage inventory items, pricing, and product categories."
      />
      <Panel title="">
        <div className="product-catalog" aria-label="Loading product catalog">
          <div className="inventory-toolbar" aria-hidden="true">
            <span className="product-skeleton product-skeleton-search" />
            <div className="catalog-filters">
              <span className="product-skeleton product-skeleton-filter" />
              <span className="product-skeleton product-skeleton-filter" />
            </div>
          </div>
          <div className="table-head product-head product-no-actions" aria-hidden="true">
            <span>IMAGE</span>
            <span>PRODUCT ID</span>
            <span>PRODUCT NAME</span>
            <span>CATEGORY</span>
            <span>COST (₦)</span>
            <span>SELLING (₦)</span>
            <span>STATUS</span>
          </div>
          <ProductRowsSkeleton showActions={false} />
          <div className="product-skeleton-footer" aria-hidden="true">
            <span className="product-skeleton product-skeleton-footer-label" />
            <span className="product-skeleton product-skeleton-footer-buttons" />
          </div>
        </div>
      </Panel>
    </AppShell>
  )
}

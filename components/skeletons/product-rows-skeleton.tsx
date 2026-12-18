export function ProductRowsSkeleton({ showActions = true }: { showActions?: boolean }) {
  return (
    <div className="product-skeleton-rows" role="status" aria-label="Loading products">
      {Array.from({ length: 6 }, (_, index) => (
        <div className={`product-row product-skeleton-row${showActions ? '' : ' product-row-no-actions'}`} key={index} aria-hidden="true">
          <span className="product-skeleton product-skeleton-thumb" />
          <span className="product-skeleton product-skeleton-id" />
          <span className="product-skeleton product-skeleton-name" />
          <span className="product-skeleton product-skeleton-category" />
          <span className="product-skeleton product-skeleton-price" />
          <span className="product-skeleton product-skeleton-price" />
          <span className="product-skeleton product-skeleton-status" />
          {showActions && <span className="product-skeleton product-skeleton-action" />}
        </div>
      ))}
      <span className="sr-only">Loading products…</span>
    </div>
  )
}

'use client'

import { FileText, Package, SlidersHorizontal, WalletCards, Circle as CircleHelp } from 'lucide-react'
import { PageHeader } from '@/components/ui/page-header'
import { Panel } from '@/components/ui/panel'
import { StatusBadge } from '@/components/ui/status-badge'
import { ActionButton } from '@/components/ui/action-button'
import { productImage } from '@/lib/data'

export function ProductDetailView() {
  return (
    <>
      <PageHeader
        eyebrow="Catalog"
        title="Product Details"
        description="View and manage product information, pricing, and inventory rules."
        action={<ActionButton href="/products/new"><FileText /> Update Product</ActionButton>}
      />
      <div className="product-detail-layout">
        <div className="product-detail-main">
          <Panel title="Basic Information" icon={CircleHelp}>
            <div className="detail-card">
              <div className="detail-fields">
                <div className="read-only-field">
                  <span>PRODUCT NAME</span>
                  <strong>Dom Pérignon Vintage 2012</strong>
                </div>
                <div className="read-only-field">
                  <span>SKU</span>
                  <strong>DP-V12-750</strong>
                </div>
                <div className="read-only-field wide">
                  <span>DESCRIPTION</span>
                  <p>Premium vintage champagne from the Moët Hennessy estate. Store in temperature-controlled cellar between 12–14°C. Handle with care — limit exposure to light and vibration.</p>
                </div>
              </div>
            </div>
          </Panel>
          <Panel title="Categorization" icon={SlidersHorizontal}>
            <div className="detail-card">
              <div className="detail-fields three">
                <div className="read-only-field"><span>CATEGORY</span><strong>Champagne</strong></div>
                <div className="read-only-field"><span>BRAND</span><strong>Dom Pérignon</strong></div>
                <div className="read-only-field"><span>UNIT OF MEASURE</span><strong>Bottle (750ml)</strong></div>
              </div>
            </div>
          </Panel>
          <Panel title="Inventory Rules" icon={SlidersHorizontal}>
            <div className="pricing-card inventory-rules-card">
              <div className="rule-row">MIN STOCK LEVEL <b>12</b></div>
              <div className="rule-row warning">REORDER LEVEL <b>24</b></div>
              <div className="rule-row">MAX STOCK LEVEL <b>120</b></div>
            </div>
          </Panel>
        </div>
        <aside className="product-detail-side">
          <Panel title="Product Visual" icon={Package}>
            <div className="visual-card">
              <img src={productImage} alt="Dom Pérignon product visual" />
            </div>
          </Panel>
          <Panel title="Pricing" icon={WalletCards}>
            <div className="pricing-card">
              <StatusBadge>ACTIVE</StatusBadge>
              <small>COST PRICE (NGN)</small>
              <strong>₦245,000</strong>
              <small>SELLING PRICE (NGN)</small>
              <strong className="amber-text">₦450,000</strong>
            </div>
          </Panel>
        </aside>
      </div>
    </>
  )
}

'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Package } from 'lucide-react'
import { PageHeader } from '@/components/ui/page-header'
import { ActionButton } from '@/components/ui/action-button'

export function NewProductView() {
  const [saved, setSaved] = useState(false)

  return (
    <>
      <PageHeader
        eyebrow="Catalog"
        title="Add Product"
        description="Enter the details for the new product."
        action={
          <label className="active-status">
            Active Status
            <input className="switch-input" type="checkbox" defaultChecked />
            <span className="switch" />
          </label>
        }
      />
      <section className="panel new-product-form">
        <div className="upload-grid">
          <label className="upload-box">
            <Package />
            <span>Drag &amp; drop or <b>browse</b></span>
            <small>Recommended: 800×800px, max 5MB</small>
          </label>
          <div className="form-stack">
            <label>PRODUCT NAME *<input placeholder="e.g. Dom Pérignon Vintage" /></label>
            <label>SKU *<input readOnly value="PRD-2026-001" /></label>
          </div>
        </div>
        <label>DESCRIPTION<textarea placeholder="Tasting notes, supplier details, storage requirements, etc." /></label>
        <div className="new-product-columns">
          <div>
            <h2>Categorization</h2>
            <label>CATEGORY *
              <select defaultValue="">
                <option value="" disabled>Select a category</option>
                <option>Beer</option>
                <option>Champagne</option>
                <option>Cocktails</option>
                <option>Mixers</option>
                <option>Spirits</option>
                <option>Wine</option>
              </select>
            </label>
            <label>BRAND<input placeholder="e.g. Moët Hennessy" /></label>
            <label>UNIT OF MEASURE *
              <select defaultValue="Bottle (750ml)">
                <option>Bottle (330ml)</option>
                <option>Bottle (500ml)</option>
                <option>Bottle (750ml)</option>
                <option>Bottle (1L)</option>
                <option>Can (330ml)</option>
                <option>Crate</option>
              </select>
            </label>
          </div>
          <div>
            <h2>Pricing &amp; Inventory Rules</h2>
            <div className="two-fields">
              <label>COST PRICE *<input placeholder="₦ 0.00" /></label>
              <label>SELLING PRICE *<input placeholder="₦ 0.00" /></label>
              <label>MIN STOCK LEVEL<input defaultValue="5" /></label>
              <label>REORDER LEVEL<input defaultValue="10" /></label>
            </div>
            <label>MAX STOCK LEVEL<input defaultValue="50" /></label>
          </div>
        </div>
        <div className="form-actions">
          <Link className="action-button secondary" href="/products">Cancel</Link>
          <button className="action-button" onClick={() => setSaved(true)}>Save Product</button>
        </div>
      </section>
      {saved && (
        <div className="modal-backdrop" role="presentation">
          <div className="success-modal" role="dialog" aria-modal="true" aria-labelledby="success-title">
            <div className="success-icon">✓</div>
            <h2 id="success-title">Product Added Successfully</h2>
            <p>Your new product has been added to the catalog and is now active.</p>
            <button className="action-button" onClick={() => setSaved(false)}>OK</button>
          </div>
        </div>
      )}
    </>
  )
}

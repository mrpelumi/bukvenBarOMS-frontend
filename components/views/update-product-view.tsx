'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowLeft, Package } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { PageHeader } from '@/components/ui/page-header'
import { ProductFormSkeleton } from '@/components/skeletons/product-form-skeleton'
import type { UpdateProductPayload } from '@/lib/api/products'
import {
  newProductSchema,
  type NewProductFormInput,
  type NewProductFormValues,
} from '@/lib/forms/products'
import { useProductQuery, useUpdateProductMutation } from '@/lib/query/products'

function FieldError({ message }: { message?: string }) {
  if (!message) {
    return null
  }

  return <small className="field-error">{message}</small>
}

export function UpdateProductView({ sku }: { sku: string }) {
  const router = useRouter()
  const productQuery = useProductQuery(sku)
  const product = productQuery.data
  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isValid },
  } = useForm<NewProductFormInput, unknown, NewProductFormValues>({
    resolver: zodResolver(newProductSchema),
    mode: 'onChange',
  })
  const [showActiveStatusNotice, setShowActiveStatusNotice] = useState(false)
  const activeStatus = watch('active')
  const description = watch('description') ?? ''

  useEffect(() => {
    if (!product) {
      return
    }

    reset({
      active: product.active,
      name: product.name,
      sku: product.sku,
      description: product.description ?? '',
      category: product.category,
      brand: product.brand,
      unit: product.unitOfPrice,
      costPrice: product.costPrice,
      sellingPrice: product.sellingPrice,
      minStockLevel: product.minStockLevel,
      reorderLevel: product.reorderLevel,
      maxStockLevel: product.maxStockLevel,
    })
  }, [product, reset])

  const updateProductMutation = useUpdateProductMutation(sku)
  const updatedProduct = updateProductMutation.data

  const onSubmit = handleSubmit((values) => {
    const payload: UpdateProductPayload = {
      active: values.active,
      description: values.description,
      brand: values.brand,
      costPrice: values.costPrice,
      sellingPrice: values.sellingPrice,
      minStockLevel: values.minStockLevel,
      reorderLevel: values.reorderLevel,
      maxStockLevel: values.maxStockLevel,
    }

    updateProductMutation.mutate(payload)
  })

  function confirmSuccessfulUpdate() {
    const detailSku = updatedProduct?.sku ?? product?.sku ?? sku

    updateProductMutation.reset()
    router.push(`/products/${encodeURIComponent(detailSku)}`)
  }

  if (productQuery.isLoading) {
    return <ProductFormSkeleton mode="edit" />
  }

  return (
    <>
      <Link className="icon-button page-back-button" href="/products" aria-label="Back to products">
        <ArrowLeft />
      </Link>
      <PageHeader
        eyebrow="Catalog"
        title="Update Product"
        description="Update product pricing, stock rules, brand, description, and status. Product identity fields are read-only."
        action={
          <label className="active-status">
            Active Status
            <input
              className="switch-input"
              type="checkbox"
              {...register('active', {
                onChange: () => setShowActiveStatusNotice(true),
              })}
            />
            <span className="switch" />
          </label>
        }
      />
      {productQuery.isError && (
        <div className="table-empty">
          Product could not be loaded. Please check the SKU and try again.
        </div>
      )}
      {productQuery.isSuccess && product && (
        <form className="panel new-product-form" onSubmit={onSubmit} noValidate>
          <div className="upload-grid">
            <div className="upload-box update-product-image-box">
              {product.productImageUrl ? (
                <img className="update-product-image" src={product.productImageUrl} alt={`${product.name} product visual`} />
              ) : (
                <div className="upload-empty">
                  <Package />
                  <span>Product image</span>
                  <small>Default image assigned</small>
                </div>
              )}
            </div>
            <div className="form-stack">
              <label>
                PRODUCT NAME
                <input readOnly className="readonly-control" {...register('name')} />
              </label>
              <label>
                SKU
                <input readOnly className="readonly-control" {...register('sku')} />
              </label>
            </div>
          </div>
          <label data-invalid={errors.description ? true : undefined}>
            DESCRIPTION
            <div className="product-description-field">
              <textarea
                className="product-description-input"
                maxLength={250}
                placeholder="Tasting notes, supplier details, storage requirements, etc."
                aria-invalid={!!errors.description}
                aria-describedby="product-description-count"
                {...register('description')}
              />
              <span className="product-description-count" id="product-description-count">
                {description.length}/250
              </span>
            </div>
            <FieldError message={errors.description?.message} />
          </label>
          <div className="new-product-columns">
            <div>
              <h2>Categorization</h2>
              <label>
                CATEGORY
                <input readOnly className="readonly-control" {...register('category')} />
              </label>
              <label data-invalid={errors.brand ? true : undefined}>
                BRAND *
                <input placeholder="e.g. Moet Hennessy" aria-invalid={!!errors.brand} {...register('brand')} />
                <FieldError message={errors.brand?.message} />
              </label>
              <label>
                UNIT OF MEASURE
                <input readOnly className="readonly-control" {...register('unit')} />
              </label>
            </div>
            <div>
              <h2>Pricing &amp; Inventory Rules</h2>
              <div className="two-fields">
                <label data-invalid={errors.costPrice ? true : undefined}>
                  COST PRICE *
                  <input type="number" min="0" step="0.01" placeholder="NGN 0.00" aria-invalid={!!errors.costPrice} {...register('costPrice')} />
                  <FieldError message={errors.costPrice?.message} />
                </label>
                <label data-invalid={errors.sellingPrice ? true : undefined}>
                  SELLING PRICE *
                  <input type="number" min="0" step="0.01" placeholder="NGN 0.00" aria-invalid={!!errors.sellingPrice} {...register('sellingPrice')} />
                  <FieldError message={errors.sellingPrice?.message} />
                </label>
                <label data-invalid={errors.minStockLevel ? true : undefined}>
                  MIN STOCK LEVEL
                  <input type="number" min="0" step="1" aria-invalid={!!errors.minStockLevel} {...register('minStockLevel')} />
                  <FieldError message={errors.minStockLevel?.message} />
                </label>
                <label data-invalid={errors.reorderLevel ? true : undefined}>
                  REORDER LEVEL
                  <input type="number" min="0" step="1" aria-invalid={!!errors.reorderLevel} {...register('reorderLevel')} />
                  <FieldError message={errors.reorderLevel?.message} />
                </label>
              </div>
              <label data-invalid={errors.maxStockLevel ? true : undefined}>
                MAX STOCK LEVEL
                <input type="number" min="1" step="1" aria-invalid={!!errors.maxStockLevel} {...register('maxStockLevel')} />
                <FieldError message={errors.maxStockLevel?.message} />
              </label>
            </div>
          </div>
          <div className="form-actions">
            <Link className="action-button secondary" href={`/products/${encodeURIComponent(product.sku)}`}>
              Cancel
            </Link>
            <button className="action-button" type="submit" disabled={!isValid || updateProductMutation.isPending}>
              {updateProductMutation.isPending ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      )}
      {updateProductMutation.isSuccess && (
        <div className="modal-backdrop" role="presentation">
          <div className="success-modal" role="dialog" aria-modal="true" aria-labelledby="update-success-title">
            <div className="success-icon">✓</div>
            <h2 id="update-success-title">Product Updated Successfully</h2>
            <p>
              {updatedProduct?.name ?? product?.name ?? 'The product'} has been updated. You can review the latest product details on the next page.
            </p>
            <button className="action-button" type="button" onClick={confirmSuccessfulUpdate}>
              OK
            </button>
          </div>
        </div>
      )}
      {updateProductMutation.isError && (
        <div className="modal-backdrop" role="presentation">
          <div className="success-modal" role="dialog" aria-modal="true" aria-labelledby="update-failure-title">
            <div className="failure-icon">X</div>
            <h2 id="update-failure-title">Update Was Not Saved</h2>
            <p>
              We could not save your changes right now. Please check the details and try again.
            </p>
            <button className="action-button" type="button" onClick={() => updateProductMutation.reset()}>
              OK
            </button>
          </div>
        </div>
      )}
      {showActiveStatusNotice && (
        <div className="modal-backdrop" role="presentation">
          <div
            className="success-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="active-status-notice-title"
            aria-describedby="active-status-notice-description"
          >
            <div className="failure-icon">!</div>
            <h2 id="active-status-notice-title">Status Change Not Saved Yet</h2>
            <p id="active-status-notice-description">
              This product is now marked as {activeStatus ? 'active' : 'disabled'} in the form. To save this change, click Save Changes.
            </p>
            <button
              className="action-button"
              type="button"
              onClick={() => setShowActiveStatusNotice(false)}
            >
              Continue Editing
            </button>
          </div>
        </div>
      )}
    </>
  )
}

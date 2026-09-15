'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { Package } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useMemo } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { PageHeader } from '@/components/ui/page-header'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  productCategoryOptions,
  productUnitOptions,
} from '@/lib/api/products'
import {
  getDefaultProductValues,
  newProductSchema,
  toCreateProductPayload,
  type NewProductFormInput,
  type NewProductFormValues,
} from '@/lib/forms/products'
import { useCreateProductMutation } from '@/lib/query/products'
import { generateProductSku } from '@/lib/services/products'

function FieldError({ message }: { message?: string }) {
  if (!message) {
    return null
  }

  return <small className="field-error">{message}</small>
}

export function NewProductView() {
  const router = useRouter()
  const defaultProductValues = useMemo(() => getDefaultProductValues(), [])
  const {
    control,
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors, isValid },
  } = useForm<NewProductFormInput, unknown, NewProductFormValues>({
    resolver: zodResolver(newProductSchema),
    defaultValues: defaultProductValues,
    mode: 'onChange',
  })

  const brand = watch('brand')
  const category = watch('category')
  const unit = watch('unit')

  useEffect(() => {
    setValue(
      'sku',
      generateProductSku({
        brand,
        category,
        unitOfPrice: unit,
      }),
      { shouldDirty: false, shouldValidate: true },
    )
  }, [brand, category, unit, setValue])

  const createProductMutation = useCreateProductMutation({
    onSuccess: () => {
      reset({
        ...defaultProductValues,
        sku: generateProductSku({ unitOfPrice: defaultProductValues.unit }),
      })
    },
  })

  const onSubmit = handleSubmit((values) => createProductMutation.mutate(toCreateProductPayload(values)))

  function confirmProductCreated() {
    createProductMutation.reset()
    router.push('/products')
  }

  return (
    <>
      <PageHeader
        eyebrow="Catalog"
        title="Add Product"
        description="Enter the details for the new product."
        action={
          <label className="active-status">
            Active Status
            <input className="switch-input" type="checkbox" {...register('active')} />
            <span className="switch" />
          </label>
        }
      />
      <form className="panel new-product-form" onSubmit={onSubmit} noValidate>
        <div className="upload-grid">
          <div className="upload-box">
            <div className="upload-empty">
              <Package />
              <span>Product image</span>
              <small>Default image assigned</small>
            </div>
          </div>
          <div className="form-stack">
            <label data-invalid={errors.name ? true : undefined}>
              PRODUCT NAME *
              <input placeholder="e.g. Dom Perignon Vintage" aria-invalid={!!errors.name} {...register('name')} />
              <FieldError message={errors.name?.message} />
            </label>
            <label data-invalid={errors.sku ? true : undefined}>
              SKU *
              <input readOnly aria-invalid={!!errors.sku} {...register('sku')} />
              <FieldError message={errors.sku?.message} />
            </label>
          </div>
        </div>
        <label data-invalid={errors.description ? true : undefined}>
          DESCRIPTION
          <textarea placeholder="Tasting notes, supplier details, storage requirements, etc." aria-invalid={!!errors.description} {...register('description')} />
          <FieldError message={errors.description?.message} />
        </label>
        <div className="new-product-columns">
          <div>
            <h2>Categorization</h2>
            <label data-invalid={errors.category ? true : undefined}>
              CATEGORY *
              <Controller
                name="category"
                control={control}
                render={({ field }) => (
                  <Select value={field.value || null} onValueChange={(value) => field.onChange(value ?? '')}>
                    <SelectTrigger aria-invalid={!!errors.category} onBlur={field.onBlur}>
                      <SelectValue placeholder="Select a category" />
                    </SelectTrigger>
                    <SelectContent>
                      {productCategoryOptions.map((option) => (
                        <SelectItem key={option} value={option}>
                          {option}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
              <FieldError message={errors.category?.message} />
            </label>
            <label data-invalid={errors.brand ? true : undefined}>
              BRAND *
              <input placeholder="e.g. Moet Hennessy" aria-invalid={!!errors.brand} {...register('brand')} />
              <FieldError message={errors.brand?.message} />
            </label>
            <label data-invalid={errors.unit ? true : undefined}>
              UNIT OF MEASURE *
              <Controller
                name="unit"
                control={control}
                render={({ field }) => (
                  <Select value={field.value || null} onValueChange={(value) => field.onChange(value ?? '')}>
                    <SelectTrigger aria-invalid={!!errors.unit} onBlur={field.onBlur}>
                      <SelectValue placeholder="Select a unit" />
                    </SelectTrigger>
                    <SelectContent>
                      {productUnitOptions.map((option) => (
                        <SelectItem key={option} value={option}>
                          {option}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
              <FieldError message={errors.unit?.message} />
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
          <Link className="action-button secondary" href="/products">
            Cancel
          </Link>
          <button className="action-button" type="submit" disabled={!isValid || createProductMutation.isPending}>
            {createProductMutation.isPending ? 'Saving...' : 'Save Product'}
          </button>
        </div>
      </form>
      {createProductMutation.isSuccess && (
        <div className="modal-backdrop" role="presentation">
          <div className="success-modal" role="dialog" aria-modal="true" aria-labelledby="success-title">
            <div className="success-icon">✓</div>
            <h2 id="success-title">Product Added Successfully</h2>
            <p>{createProductMutation.data.name} has been added to the catalog and is now active.</p>
            <button className="action-button" type="button" onClick={confirmProductCreated}>
              OK
            </button>
          </div>
        </div>
      )}
      {createProductMutation.isError && (
        <div className="modal-backdrop" role="presentation">
          <div className="success-modal" role="dialog" aria-modal="true" aria-labelledby="failure-title">
            <div className="failure-icon">X</div>
            <h2 id="failure-title">Product Could Not Be Added</h2>
            <p>Please check your connection or backend service, then try saving the product again.</p>
            <button className="action-button" type="button" onClick={() => createProductMutation.reset()}>
              OK
            </button>
          </div>
        </div>
      )}
    </>
  )
}

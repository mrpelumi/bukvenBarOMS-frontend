'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowLeft, ImagePlus, Package, X } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useMemo, useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { PageHeader } from '@/components/ui/page-header'
import { ProductFormSkeleton } from '@/components/skeletons/product-form-skeleton'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  getDefaultProductValues,
  newProductSchema,
  toCreateProductPayload,
  type NewProductFormInput,
  type NewProductFormValues,
} from '@/lib/forms/products'
import { useCreateProductMutation, useProductUnitOfPriceOptionsQuery } from '@/lib/query/products'
import { useCategoriesQuery } from '@/lib/query/categories'
import { generateProductSku } from '@/lib/services/products'

const MAX_PRODUCT_IMAGE_SIZE = 5 * 1024 * 1024
const PRODUCT_IMAGE_ACCEPT = 'image/jpeg,image/png,image/webp'

function formatFileSize(size: number) {
  return `${(size / (1024 * 1024)).toFixed(1)} MB`
}

function FieldError({ message }: { message?: string }) {
  if (!message) {
    return null
  }

  return <small className="field-error">{message}</small>
}

export function NewProductView() {
  const router = useRouter()
  const [selectedImage, setSelectedImage] = useState<File | null>(null)
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null)
  const [imageUploadError, setImageUploadError] = useState<string | null>(null)
  const [isUploadingImage, setIsUploadingImage] = useState(false)
  const categoriesQuery = useCategoriesQuery()
  const unitOfPriceOptionsQuery = useProductUnitOfPriceOptionsQuery()
  const unitOfPriceOptions = unitOfPriceOptionsQuery.data ?? []
  const activeCategories = categoriesQuery.data?.filter((category) => category.active) ?? []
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
  const description = watch('description') ?? ''
  const unit = watch('unit')

  useEffect(() => {
    if (!selectedImage) {
      setImagePreviewUrl(null)
      return
    }

    const previewUrl = URL.createObjectURL(selectedImage)
    setImagePreviewUrl(previewUrl)

    return () => URL.revokeObjectURL(previewUrl)
  }, [selectedImage])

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
      setSelectedImage(null)
      reset({
        ...defaultProductValues,
        sku: generateProductSku({ unitOfPrice: defaultProductValues.unit }),
      })
    },
  })

  function handleImageSelection(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0] ?? null
    event.target.value = ''

    if (file && !['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setImageUploadError('Choose a JPEG, PNG, or WebP image.')
      return
    }

    if (file && file.size > MAX_PRODUCT_IMAGE_SIZE) {
      setImageUploadError('The image must be 5 MB or smaller. Choose a smaller image.')
      return
    }

    setImageUploadError(null)
    setSelectedImage(file)
  }

  async function uploadSelectedImage(file: File) {
    const tokenResponse = await fetch('/api/auth/token', { cache: 'no-store' })

    if (!tokenResponse.ok) {
      throw new Error('Your session could not be refreshed. Please sign in again.')
    }

    const imageFormData = new FormData()
    imageFormData.set('file', file)
    const uploadResponse = await fetch('/api/products/image-upload', {
      method: 'POST',
      body: imageFormData,
    })
    const uploadResult = await uploadResponse.json() as {
      productImageUrl?: string
      message?: string
    }

    if (!uploadResponse.ok || !uploadResult.productImageUrl) {
      throw new Error(uploadResult.message ?? 'The image could not be uploaded.')
    }

    return uploadResult.productImageUrl
  }

  const onSubmit = handleSubmit(async (values) => {
    let productImageUrl: string | undefined

    if (selectedImage) {
      setIsUploadingImage(true)
      setImageUploadError(null)

      try {
        productImageUrl = await uploadSelectedImage(selectedImage)
      } catch (error) {
        setImageUploadError(error instanceof Error ? error.message : 'The image could not be uploaded. Please try again.')
        setIsUploadingImage(false)
        return
      }

      setIsUploadingImage(false)
    }

    createProductMutation.mutate(toCreateProductPayload(values, productImageUrl))
  })

  if (categoriesQuery.isLoading || unitOfPriceOptionsQuery.isLoading) {
    return <ProductFormSkeleton mode="create" />
  }

  function confirmProductCreated() {
    createProductMutation.reset()
    router.push('/products')
  }

  return (
    <>
      <Link className="icon-button page-back-button" href="/products" aria-label="Back to products">
        <ArrowLeft />
      </Link>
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
          <div className={`upload-box product-image-upload-box${selectedImage ? ' has-preview' : ''}`}>
            {imagePreviewUrl ? (
              <div className="product-image-selected">
                <img className="product-image-preview" src={imagePreviewUrl} alt={`Preview of ${selectedImage?.name ?? 'selected product image'}`} />
                <div className="product-image-file-details">
                  <div className="product-image-file-name">
                    <strong title={selectedImage?.name}>{selectedImage?.name}</strong>
                    <small>{selectedImage ? formatFileSize(selectedImage.size) : ''}</small>
                  </div>
                  <div className="product-image-file-actions">
                    <label className="action-button secondary product-image-replace" htmlFor="product-image-input">
                      <ImagePlus aria-hidden="true" />
                      Replace
                    </label>
                    <button
                      className="action-button secondary product-image-remove"
                      type="button"
                      aria-label="Remove image"
                      onClick={() => {
                        setSelectedImage(null)
                        setImageUploadError(null)
                      }}
                    >
                      <X aria-hidden="true" />
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="product-image-empty-state">
                <div className="product-image-empty-icon"><Package aria-hidden="true" /></div>
                <div className="product-image-empty-copy">
                  <strong>Product image</strong>
                  <small>Choose one clear image of the product. You can replace or remove it before saving.</small>
                  <small>JPEG, PNG, or WebP · Maximum 5 MB</small>
                </div>
                <label className="action-button secondary product-image-select" htmlFor="product-image-input">
                  <ImagePlus aria-hidden="true" />
                  Choose image
                </label>
              </div>
            )}
            <input
              id="product-image-input"
              className="product-image-input"
              type="file"
              accept={PRODUCT_IMAGE_ACCEPT}
              aria-label="Select a product image"
              onChange={handleImageSelection}
            />
            {imageUploadError && <small className="field-error product-image-error" role="alert">{imageUploadError}</small>}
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
            <label data-invalid={errors.category ? true : undefined}>
              CATEGORY *
              <Controller
                name="category"
                control={control}
                render={({ field }) => (
                  <Select value={field.value || null} onValueChange={(value) => field.onChange(value ?? '')}>
                    <SelectTrigger aria-invalid={!!errors.category} onBlur={field.onBlur}>
                      <SelectValue placeholder={categoriesQuery.isLoading ? 'Loading categories…' : 'Select a category'} />
                    </SelectTrigger>
                    <SelectContent>
                      {activeCategories.map((option) => (
                        <SelectItem key={option.id} value={option.name}>
                          <span className="category-select-option">
                            <span className="category-color-dot" style={{ backgroundColor: option.color }} />
                            {option.name}
                          </span>
                        </SelectItem>
                      ))}
                      {!categoriesQuery.isLoading && activeCategories.length === 0 && (
                        <SelectItem value="__no_active_categories" disabled>
                          No active categories available
                        </SelectItem>
                      )}
                    </SelectContent>
                  </Select>
                )}
              />
              <FieldError message={errors.category?.message} />
              {categoriesQuery.isError && <small className="field-error">Categories could not be loaded. Please try again.</small>}
              {!categoriesQuery.isLoading && categoriesQuery.isSuccess && activeCategories.length === 0 && (
                <Link className="category-manage-hint" href="/products/categories">Manage product categories</Link>
              )}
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
                      <SelectValue placeholder={unitOfPriceOptionsQuery.isLoading ? 'Loading units…' : 'Select a unit'} />
                    </SelectTrigger>
                    <SelectContent>
                      {unitOfPriceOptions.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                      {unitOfPriceOptionsQuery.isSuccess && unitOfPriceOptions.length === 0 && (
                        <SelectItem value="__no_units_available" disabled>
                          No units are available
                        </SelectItem>
                      )}
                    </SelectContent>
                  </Select>
                )}
              />
              <FieldError message={errors.unit?.message} />
              {unitOfPriceOptionsQuery.isError && (
                <small className="field-error">Unit options could not be loaded. Please check the backend service and try again.</small>
              )}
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
        <div className="form-actions product-form-actions">
          <Link className="action-button secondary" href="/products">
            Cancel
          </Link>
          <button className="action-button" type="submit" disabled={!isValid || createProductMutation.isPending || isUploadingImage}>
            {isUploadingImage ? 'Uploading image...' : createProductMutation.isPending ? 'Saving...' : 'Save Product'}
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

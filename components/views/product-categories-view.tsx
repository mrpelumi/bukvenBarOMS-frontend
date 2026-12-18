'use client'

import { isAxiosError } from 'axios'
import { Ban, Check, Palette, Plus, Tags } from 'lucide-react'
import { useState, type CSSProperties, type FormEvent } from 'react'
import { PageHeader } from '@/components/ui/page-header'
import { Panel } from '@/components/ui/panel'
import { StatusBadge } from '@/components/ui/status-badge'
import { ProductCategoriesSkeleton } from '@/components/skeletons/product-categories-skeleton'
import {
  categoryColorPalette,
  normalizeCategoryName,
  type CategoryColor,
  type CategoryResponse,
} from '@/lib/api/categories'
import {
  useCategoriesQuery,
  useCreateCategoryMutation,
  useUpdateCategoryMutation,
} from '@/lib/query/categories'

type Feedback = { tone: 'success' | 'failure'; message: string } | null

function apiErrorMessage(error: unknown, fallback: string) {
  if (isAxiosError<{ message?: string; detail?: string; error?: string; title?: string } | string>(error)) {
    const responseData = error.response?.data
    if (typeof responseData === 'string' && responseData.trim()) return responseData
    if (responseData && typeof responseData === 'object') {
      const message = responseData.message ?? responseData.detail ?? responseData.title ?? responseData.error
      if (message) return message
    }

    if (error.response?.status) {
      return `${fallback} (Server returned ${error.response.status}${error.response.statusText ? `: ${error.response.statusText}` : ''})`
    }
  }

  return error instanceof Error ? error.message : fallback
}

function CategoryColorPicker({
  value,
  onChange,
}: {
  value: CategoryColor
  onChange: (color: CategoryColor) => void
}) {
  return (
    <div className="category-color-field">
      <span className="category-field-label"><Palette /> Category color</span>
      <div className="category-color-options" role="radiogroup" aria-label="Choose a category color">
        {categoryColorPalette.map((color) => (
          <button
            key={color.value}
            className={`category-color-option ${value === color.value ? 'selected' : ''}`}
            style={{ '--category-swatch': color.value } as CSSProperties}
            type="button"
            role="radio"
            aria-checked={value === color.value}
            aria-label={`${color.name} ${color.value}`}
            title={`${color.name} ${color.value}`}
            onClick={() => onChange(color.value)}
          />
        ))}
        <code className="category-hex-value">{value}</code>
      </div>
    </div>
  )
}

function CategoryRow({
  category,
  pending,
  onToggle,
}: {
  category: CategoryResponse
  pending: boolean
  onToggle: (category: CategoryResponse) => void
}) {
  const hasAssignedProducts = (category.productCount ?? 0) > 0

  return (
    <article className="category-card" style={{ '--category-card-color': category.color } as CSSProperties}>
      <div className="category-name-cell">
        <span className="category-color-dot" style={{ backgroundColor: category.color }} />
        <span className="category-name-content">
          <strong>{normalizeCategoryName(category.name)}</strong>
          <small title={category.id}>{category.id}</small>
        </span>
      </div>
      <div className="category-card-meta">
        <div className="category-card-field">
          <span>COLOR</span>
          <code>{category.color.toUpperCase()}</code>
        </div>
        <div className="category-card-field">
          <span>PRODUCTS ASSIGNED</span>
          <strong>{category.productCount?.toLocaleString() ?? '—'}</strong>
        </div>
      </div>
      <div className="category-card-bottom">
        <div className="category-card-state">
          <StatusBadge>{category.active ? 'Active' : 'Disabled'}</StatusBadge>
          {category.active && hasAssignedProducts && (
            <small>Move assigned products before disabling.</small>
          )}
        </div>
        <button
          className={`action-button secondary category-toggle ${category.active ? 'disable' : 'enable'}`}
          type="button"
          disabled={pending || (category.active && hasAssignedProducts)}
          title={category.active && hasAssignedProducts
            ? 'Move assigned products to another category before disabling this one.'
            : undefined}
          onClick={() => onToggle(category)}
        >
          {category.active ? <Ban /> : <Check />}
          {category.active ? 'Disable' : 'Enable'}
        </button>
      </div>
    </article>
  )
}

export function ProductCategoriesView() {
  const categoriesQuery = useCategoriesQuery()
  const createMutation = useCreateCategoryMutation()
  const updateMutation = useUpdateCategoryMutation()
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [name, setName] = useState('')
  const [color, setColor] = useState<CategoryColor>(categoryColorPalette[0].value)
  const [feedback, setFeedback] = useState<Feedback>(null)
  const categories = categoriesQuery.data ?? []
  const categoryNameExists = Boolean(name.trim()) && categories.some(
    (category) => normalizeCategoryName(category.name) === normalizeCategoryName(name),
  )

  function submitCategory(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const normalizedName = normalizeCategoryName(name)
    if (!normalizedName) return

    if (categoryNameExists) {
      setFeedback({ tone: 'failure', message: 'A category with this name already exists. Choose a different name.' })
      return
    }

    setFeedback(null)
    createMutation.mutate(
      { name: normalizedName, color },
      {
        onSuccess: (createdCategory) => {
          setName('')
          setColor(categoryColorPalette[0].value)
          setShowCreateForm(false)
          setFeedback({ tone: 'success', message: `${createdCategory.name} was added to product categories.` })
        },
        onError: (error) => {
          setFeedback({
            tone: 'failure',
            message: apiErrorMessage(error, 'The category could not be created. Check that its name is unique and try again.'),
          })
        },
      },
    )
  }

  function toggleCategory(category: CategoryResponse) {
    setFeedback(null)
    updateMutation.mutate(
      { id: category.id, payload: { name: category.name, active: !category.active } },
      {
        onSuccess: (updatedCategory) => {
          setFeedback({
            tone: 'success',
            message: `${updatedCategory.name} is now ${updatedCategory.active ? 'active' : 'disabled'}.`,
          })
        },
        onError: (error) => {
          const fallback = category.active
            ? 'This category cannot be disabled while products are assigned to it. Reassign those products, then try again.'
            : 'The category could not be enabled. Please try again.'
          setFeedback({ tone: 'failure', message: apiErrorMessage(error, fallback) })
        },
      },
    )
  }

  if (categoriesQuery.isLoading) {
    return <ProductCategoriesSkeleton />
  }

  return (
    <>
      <PageHeader
        eyebrow="Catalog"
        title="Product Categories"
        description="Create and manage the categories available when adding products."
        action={(
          <button
            className="action-button"
            type="button"
            onClick={() => { setShowCreateForm((visible) => !visible); setFeedback(null) }}
          >
            <Plus /> {showCreateForm ? 'Close Form' : 'New Category'}
          </button>
        )}
      />

      {feedback && (
        <div className={`category-feedback ${feedback.tone}`} role="status">
          {feedback.message}
        </div>
      )}

      {showCreateForm && (
        <Panel title="Create Category" icon={Plus}>
          <form className="category-create-form" onSubmit={submitCategory}>
            <label className="category-name-field">
              CATEGORY NAME
              <input
                autoFocus
                maxLength={80}
                value={name}
                onChange={(event) => setName(normalizeCategoryName(event.target.value))}
                placeholder="e.g. Non-alcoholic spirits"
                required
              />
              {categoryNameExists && (
                <small className="field-error" role="alert">A category with this name already exists.</small>
              )}
            </label>
            <CategoryColorPicker value={color} onChange={setColor} />
            <button className="action-button" type="submit" disabled={!name.trim() || categoryNameExists || createMutation.isPending}>
              <Plus /> {createMutation.isPending ? 'Creating…' : 'Create Category'}
            </button>
          </form>
        </Panel>
      )}

      <Panel title="Categories" icon={Tags} count={categories.length} countLabel="total">
        <p className="category-condition-note">
          Active categories can be selected for new products. A category with products assigned to it cannot be disabled.
        </p>
        {categoriesQuery.isError && (
          <div className="table-empty">Categories could not be loaded. Please check the backend service and try again.</div>
        )}
        {categoriesQuery.isSuccess && categories.length === 0 && (
          <div className="table-empty">No categories yet. Create a category to use it when adding products.</div>
        )}
        {categoriesQuery.isSuccess && categories.length > 0 && (
          <div className="category-manager-grid">
            {categories.map((category) => (
              <CategoryRow
                key={category.id}
                category={category}
                pending={updateMutation.isPending}
                onToggle={toggleCategory}
              />
            ))}
          </div>
        )}
      </Panel>
    </>
  )
}

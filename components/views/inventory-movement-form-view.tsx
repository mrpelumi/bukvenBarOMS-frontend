'use client'

import { useMemo, useState } from 'react'
import { Select } from '@base-ui/react/select'
import { Check, ChevronDown, PackageCheck, Repeat2, SlidersHorizontal } from 'lucide-react'
import { Panel } from '@/components/ui/panel'
import { StatusBadge } from '@/components/ui/status-badge'
import { products } from '@/lib/data'

type Mode = 'transfer' | 'adjustment'
type Location = 'Cold Storage' | 'Main Bar'
type AdjustmentReason = 'Damage' | 'Loss' | 'Expiry' | 'Count Variance'

type SelectOption<T extends string> = {
  value: T
  label: string
}

const locations: Array<SelectOption<Location>> = [
  { value: 'Cold Storage', label: 'Cold Storage' },
  { value: 'Main Bar', label: 'Main Bar' },
]

const adjustmentReasons: Array<SelectOption<AdjustmentReason>> = [
  { value: 'Damage', label: 'Damage' },
  { value: 'Loss', label: 'Loss' },
  { value: 'Expiry', label: 'Expiry' },
  { value: 'Count Variance', label: 'Count Variance' },
]

const productOptions = products
  .filter((product) => product.status === 'Active')
  .map((product) => ({ value: product.id, label: product.name }))

const pageConfig = {
  transfer: {
    eyebrow: 'Inventory Transfer',
    title: 'Create Transfer',
    description: 'Move stock between Cold Storage and Main Bar with a traceable source and destination.',
    icon: Repeat2,
    submitLabel: 'Create Transfer',
  },
  adjustment: {
    eyebrow: 'Inventory Adjustment',
    title: 'Create Adjustment',
    description: 'Submit a controlled correction for damage, loss, expiry, or count variance.',
    icon: SlidersHorizontal,
    submitLabel: 'Create Adjustment',
  },
}

function FieldSelect<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string
  value: T
  options: Array<SelectOption<T>>
  onChange: (value: T) => void
}) {
  return (
    <label>
      {label}
      <Select.Root<T> value={value} onValueChange={(nextValue) => nextValue && onChange(nextValue)} items={options}>
        <Select.Trigger className="form-select-trigger" aria-label={label}>
          <Select.Value />
          <Select.Icon>
            <ChevronDown />
          </Select.Icon>
        </Select.Trigger>
        <Select.Portal>
          <Select.Positioner sideOffset={6} align="start">
            <Select.Popup className="select-popup">
              <Select.List>
                {options.map((option) => (
                  <Select.Item className="select-item" key={option.value} value={option.value}>
                    <Select.ItemText>{option.label}</Select.ItemText>
                    <Select.ItemIndicator className="select-item-indicator">
                      <Check />
                    </Select.ItemIndicator>
                  </Select.Item>
                ))}
              </Select.List>
            </Select.Popup>
          </Select.Positioner>
        </Select.Portal>
      </Select.Root>
    </label>
  )
}

export function InventoryMovementFormView({ mode }: { mode: Mode }) {
  const config = pageConfig[mode]
  const Icon = config.icon
  const [productId, setProductId] = useState(productOptions[0]?.value ?? '')
  const [location, setLocation] = useState<Location>('Cold Storage')
  const [toLocation, setToLocation] = useState<Location>('Main Bar')
  const [quantity, setQuantity] = useState('24')
  const [reason, setReason] = useState<AdjustmentReason>('Count Variance')
  const [systemQuantity, setSystemQuantity] = useState('64')
  const [actualQuantity, setActualQuantity] = useState('58')
  const [notes, setNotes] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const selectedProduct = productOptions.find((product) => product.value === productId)
  const numericQuantity = Number(quantity) || 0
  const variance = (Number(actualQuantity) || 0) - (Number(systemQuantity) || 0)
  const transferDestinationOptions = useMemo(
    () => locations.filter((option) => option.value !== location),
    [location],
  )
  const sourceLabel = mode === 'transfer' ? location : 'System Count'
  const destinationLabel = mode === 'transfer' ? toLocation : location
  const isCountVariance = mode === 'adjustment' && reason === 'Count Variance'
  const setTransferSource = (nextLocation: Location) => {
    setLocation(nextLocation)
    setToLocation(nextLocation === 'Cold Storage' ? 'Main Bar' : 'Cold Storage')
  }
  const setTransferDestination = (nextLocation: Location) => {
    setToLocation(nextLocation)
    setLocation(nextLocation === 'Cold Storage' ? 'Main Bar' : 'Cold Storage')
  }
  const submitForm = () => {
    setSuccessMessage(mode === 'transfer' ? 'Transfer created successfully.' : 'Adjustment created successfully.')
  }

  return (
    <>
      <div className="embedded-form-header">
        <div>
          <span>{config.eyebrow}</span>
          <h2>{config.title}</h2>
          <p>{config.description}</p>
        </div>
        <span className="shift-chip"><i /> Draft</span>
      </div>
      <div className="inventory-create-layout">
        <div className="inventory-create-main">
          <Panel title="Movement Details" icon={Icon}>
            <div className="inventory-form">
              <FieldSelect label="Product" value={productId} options={productOptions} onChange={setProductId} />
              {mode === 'transfer' ? (
                <>
                  <FieldSelect label="From Location" value={location} options={locations} onChange={setTransferSource} />
                  <FieldSelect label="To Location" value={toLocation} options={transferDestinationOptions} onChange={setTransferDestination} />
                </>
              ) : (
                <>
                  <FieldSelect label="Location" value={location} options={locations} onChange={setLocation} />
                  <FieldSelect label="Reason" value={reason} options={adjustmentReasons} onChange={setReason} />
                </>
              )}
              {mode === 'adjustment' ? (
                isCountVariance ? (
                  <>
                    <label>
                      System Quantity
                      <input value={systemQuantity} readOnly />
                    </label>
                    <label>
                      Actual Quantity
                      <input value={actualQuantity} onChange={(event) => setActualQuantity(event.target.value)} inputMode="numeric" />
                    </label>
                    <label>
                      Variance
                      <input value={variance} readOnly />
                    </label>
                  </>
                ) : (
                  <label>
                    Bottles Affected
                    <input value={quantity} onChange={(event) => setQuantity(event.target.value)} inputMode="numeric" />
                  </label>
                )
              ) : (
                <label>
                  Transfer Quantity
                  <input value={quantity} onChange={(event) => setQuantity(event.target.value)} inputMode="numeric" />
                </label>
              )}
              <label className="wide">
                Notes
                <textarea value={notes} onChange={(event) => setNotes(event.target.value)} placeholder="Add operational context for approval and audit..." />
              </label>
            </div>
          </Panel>
        </div>
        <aside className="inventory-create-side">
          <Panel title="Preview" icon={PackageCheck}>
            <div className="movement-preview">
              <StatusBadge>{mode === 'adjustment' ? 'Pending' : 'Draft'}</StatusBadge>
              <h3>{selectedProduct?.label}</h3>
              <div><span>Source</span><b>{sourceLabel}</b></div>
              <div><span>Destination</span><b>{destinationLabel}</b></div>
              <div>
                <span>{isCountVariance ? 'Variance' : mode === 'adjustment' ? 'Bottles Affected' : 'Quantity'}</span>
                <b className={isCountVariance && variance < 0 ? 'red-text' : 'green-text'}>{isCountVariance ? variance : numericQuantity}</b>
              </div>
              <button className="action-button" onClick={submitForm} type="button"><Check /> {config.submitLabel}</button>
            </div>
          </Panel>
        </aside>
      </div>
      {successMessage && (
        <div className="modal-backdrop" role="presentation">
          <div className="success-modal" role="dialog" aria-modal="true" aria-labelledby="inventory-success-title">
            <div className="success-icon">✓</div>
            <h2 id="inventory-success-title">{successMessage}</h2>
            <p>The inventory ledger will update after this record is completed or approved.</p>
            <button className="action-button" onClick={() => setSuccessMessage('')} type="button">Done</button>
          </div>
        </div>
      )}
    </>
  )
}

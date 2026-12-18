'use client'

import { useEffect, useState } from 'react'
import { Select } from '@base-ui/react/select'
import { TriangleAlert as AlertTriangle, ArrowDownRight, Box, Check, ChevronDown, FileText, GlassWater, Package, Plus, Search, Truck, WalletCards } from 'lucide-react'
import { PageHeader } from '@/components/ui/page-header'
import { Panel } from '@/components/ui/panel'
import { StatCard } from '@/components/ui/stat-card'
import { StatusBadge } from '@/components/ui/status-badge'
import { ActionButton } from '@/components/ui/action-button'
import { InventoryMovementFormView } from '@/components/views/inventory-movement-form-view'
import { HorizontalMetricChart, VerticalMetricChart } from '@/components/ui/nivo-charts'
import {
  type InventoryKpiValuesResponse,
  type InventoryOverviewMovementPeriod,
  stockMovementDirectionOptions,
  stockMovementDirectionStyles,
  stockMovementTypeOptions,
  stockMovementTypeStyles,
  stockStatusOptions,
  type StockMovementDirection,
  type StockMovementType,
  type StockStatus,
} from '@/lib/api/inventory'
import type { ProductCategory } from '@/lib/api/products'
import { useAuthSessionQuery } from '@/lib/query/auth-session'
import { useCategoriesQuery } from '@/lib/query/categories'
import { useInventoryOverviewQuery, useStockItemsQuery, useStockMovementsQuery } from '@/lib/query/inventory'

const tabs = ['Overview', 'Stock', 'Movements', 'Transfers', 'Adjustments']
type StockCategoryFilter = 'all' | ProductCategory
type StockStatusFilter = 'all' | StockStatus
type MovementTypeFilter = 'all' | StockMovementType
type MovementLocationFilter = 'all' | 'Cold Storage' | 'Main Bar'
type MovementDirectionFilter = 'all' | StockMovementDirection

const movementPeriods: Array<{
  value: InventoryOverviewMovementPeriod
  label: string
}> = [
  {
    value: '7-days',
    label: 'Last 7 days',
  },
  {
    value: '4-weeks',
    label: 'Last 4 weeks',
  },
  {
    value: '6-months',
    label: 'Last 6 months',
  },
]

const defaultInventoryKpis: InventoryKpiValuesResponse = {
  stockValue: 0,
  unitsOnHand: 0,
  lowStock: 0,
  outOfStock: 0,
  stockReceived: 0,
  stockIssued: 0,
}

const stockStatusFilters: Array<{ value: StockStatusFilter, label: string }> = [
  { value: 'all', label: 'All Statuses' },
  ...stockStatusOptions.map((status) => ({ value: status, label: status })),
]
const movementTypeFilters: Array<{ value: MovementTypeFilter, label: string }> = [
  { value: 'all', label: 'All Movements' },
  ...stockMovementTypeOptions.map((type) => ({ value: type, label: type })),
]
const movementLocationFilters: Array<{ value: MovementLocationFilter, label: string }> = [
  { value: 'all', label: 'All Locations' },
  { value: 'Cold Storage', label: 'Cold Storage' },
  { value: 'Main Bar', label: 'Main Bar' },
]
const movementDirectionFilters: Array<{ value: MovementDirectionFilter, label: string }> = [
  { value: 'all', label: 'All Directions' },
  ...stockMovementDirectionOptions.map((direction) => ({ value: direction, label: direction })),
]

function movementDateInputValue(date: string) {
  const [datePart] = date.split(' · ')
  const parsed = new Date(datePart)

  if (Number.isNaN(parsed.getTime())) {
    return ''
  }

  const month = String(parsed.getMonth() + 1).padStart(2, '0')
  const day = String(parsed.getDate()).padStart(2, '0')

  return `${parsed.getFullYear()}-${month}-${day}`
}

function displaySkuSuffix(sku: string) {
  return sku.split('-').at(-1) ?? sku
}

function adjustmentReasonLabel(reason: string) {
  const normalizedReason = reason.trim().toLowerCase()

  if (normalizedReason.startsWith('count variance')) {
    return 'Count Variance'
  }

  if (normalizedReason.startsWith('expiry')) {
    return 'Expiry'
  }

  if (normalizedReason.startsWith('loss')) {
    return 'Loss'
  }

  if (normalizedReason.startsWith('damage')) {
    return 'Damage'
  }

  return ''
}

function money(value: number) {
  const absoluteValue = Math.abs(value)

  if (absoluteValue >= 1_000_000) {
    return `₦${(value / 1_000_000).toLocaleString()}M`
  }

  return `₦${value.toLocaleString()}`
}

export function InventoryView() {
  const [tab, setTab] = useState('Overview')
  const authSessionQuery = useAuthSessionQuery()
  const isAdmin = authSessionQuery.data?.isAdmin ?? false
  const activeTab = !isAdmin && tab === 'Adjustments' ? 'Overview' : tab
  const visibleTabs = isAdmin ? tabs : tabs.filter((item) => item !== 'Adjustments')
  const [query, setQuery] = useState('')
  const [movementQuery, setMovementQuery] = useState('')
  const [movementType, setMovementType] = useState<MovementTypeFilter>('all')
  const [movementLocation, setMovementLocation] = useState<MovementLocationFilter>('all')
  const [movementDirection, setMovementDirection] = useState<MovementDirectionFilter>('all')
  const [movementDate, setMovementDate] = useState('')
  const [movementPage, setMovementPage] = useState(0)
  const [movementPeriod, setMovementPeriod] = useState<InventoryOverviewMovementPeriod>('7-days')
  const [stockPage, setStockPage] = useState(0)
  const [stockCategory, setStockCategory] = useState<StockCategoryFilter>('all')
  const [stockStatus, setStockStatus] = useState<StockStatusFilter>('all')
  const categoriesQuery = useCategoriesQuery()
  const stockCategoryFilters: Array<{ value: StockCategoryFilter, label: string }> = [
    { value: 'all', label: 'All Categories' },
    ...(categoriesQuery.data ?? []).map((category) => ({ value: category.name, label: category.name })),
  ]
  const inventoryOverviewQuery = useInventoryOverviewQuery(movementPeriod)
  const stockItemsQuery = useStockItemsQuery(stockPage)
  const stockMovementsQuery = useStockMovementsQuery(movementPage)

  useEffect(() => {
    if (!isAdmin && tab === 'Adjustments') {
      setTab('Overview')
    }
  }, [isAdmin, tab])

  const inventoryOverview = inventoryOverviewQuery.data
  const inventoryKpis = inventoryOverview?.kpis ?? defaultInventoryKpis
  const stockItemsPage = stockItemsQuery.data
  const stockMovementsPage = stockMovementsQuery.data
  const stockItems = stockItemsPage?.content ?? []
  const stockMovements = stockMovementsPage?.content ?? []
  const stockMovementData = inventoryOverview?.stockMovementData.map((point) => ({
    ...point,
    color: 'stock' as const,
  })) ?? []
  const topMovingProductData = inventoryOverview?.topMovingProductData.map((point) => ({
    ...point,
    color: 'stock' as const,
  })) ?? []
  const filtered = stockItems.filter((item) =>
    `${item.name} ${item.sku} ${item.location}`.toLowerCase().includes(query.toLowerCase()) &&
    (stockCategory === 'all' || item.category.trim().toUpperCase() === stockCategory) &&
    (stockStatus === 'all' || item.status === stockStatus)
  )
  const filteredMovements = stockMovements.filter((row) =>
    row.product.toLowerCase().includes(movementQuery.toLowerCase()) &&
    (movementType === 'all' || row.type === movementType) &&
    (movementLocation === 'all' || row.location === movementLocation) &&
    (movementDirection === 'all' || row.direction === movementDirection) &&
    (!movementDate || movementDateInputValue(row.date) === movementDate)
  )
  const movementStart = stockMovementsPage && filteredMovements.length ? stockMovementsPage.page * stockMovementsPage.size + 1 : 0
  const movementEnd = stockMovementsPage ? stockMovementsPage.page * stockMovementsPage.size + filteredMovements.length : 0

  return (
    <>
      <PageHeader
        eyebrow="Stock Control"
        title={`Inventory — ${activeTab}`}
        description="Monitor stock levels, movements, and inventory health across locations."
        action={
          <div className="inventory-actions">
            <ActionButton><FileText /> Export</ActionButton>
          </div>
        }
      />
      <div className="inventory-tabs">
        {visibleTabs.map((item) => (
          <button className={activeTab === item ? 'active' : ''} onClick={() => setTab(item)} key={item}>
            {item}
          </button>
        ))}
      </div>

      {activeTab === 'Overview' ? (
        <>
          <div className="stats-grid inventory-overview-kpis">
            {isAdmin && <StatCard title="Stock Value" value={money(inventoryKpis.stockValue)} detail="Estimated value on hand" tone="amber" icon={WalletCards} trend="up" />}
            <StatCard title="Units on Hand" value={inventoryKpis.unitsOnHand.toLocaleString()} detail="Physical quantity held" tone="blue" icon={Package} />
            <StatCard title="Low Stock" value={inventoryKpis.lowStock.toLocaleString()} detail="At or below reorder level" tone="red" icon={AlertTriangle} trend="down" />
            <StatCard title="Out of Stock" value={inventoryKpis.outOfStock.toLocaleString()} detail="Products unavailable" tone="red" icon={Box} trend="down" />
            <StatCard title="Stock Received" value={inventoryKpis.stockReceived.toLocaleString()} detail="Units in period" tone="green" icon={Truck} trend="up" />
            <StatCard title="Stock Issued" value={inventoryKpis.stockIssued.toLocaleString()} detail="Units out in period" tone="blue" icon={ArrowDownRight} trend="down" />
          </div>
          {inventoryOverviewQuery.isError && (
            <div className="inventory-overview-error table-empty">Inventory overview could not be loaded. Please check the backend service and try again.</div>
          )}
          <div className="inventory-chart-grid">
            <Panel
              title="Stock Movement Trend"
              selectChip={
                <Select.Root<InventoryOverviewMovementPeriod>
                  value={movementPeriod}
                  onValueChange={(value) => value && setMovementPeriod(value)}
                  items={movementPeriods.map(({ value, label }) => ({ value, label }))}
                >
                  <Select.Trigger className="select-chip trend-select-trigger" aria-label="Stock movement period">
                    <Select.Value />
                    <Select.Icon>
                      <ChevronDown />
                    </Select.Icon>
                  </Select.Trigger>
                  <Select.Portal>
                    <Select.Positioner sideOffset={6} align="end">
                      <Select.Popup className="select-popup">
                        <Select.List>
                          {movementPeriods.map((period) => (
                            <Select.Item className="select-item" key={period.value} value={period.value}>
                              <Select.ItemText>{period.label}</Select.ItemText>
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
              }
            >
              <VerticalMetricChart data={stockMovementData} showEmptyBaseline valueFormatter={(value) => value.toLocaleString()} />
              <p className="card-explainer">Compares stock received vs issued to reveal whether consumption outpaces replenishment.</p>
            </Panel>
            <Panel title="Top Moving Products">
              <HorizontalMetricChart data={topMovingProductData} showEmptyBaseline valueFormatter={(value) => value.toLocaleString()} />
            </Panel>
          </div>
        </>
      ) : activeTab === 'Stock' ? (
        <Panel title="">
          <div className="inventory-toolbar">
            <label className="table-search">
              <Search />
              <input
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value)
                  setStockPage(0)
                }}
                placeholder="Search product, SKU or barcode..."
              />
            </label>
            <div className="table-filters">
              <Select.Root<StockCategoryFilter>
                value={stockCategory}
                onValueChange={(value) => {
                  if (value) {
                    setStockCategory(value)
                    setStockPage(0)
                  }
                }}
                items={stockCategoryFilters}
              >
                <Select.Trigger className="filter-select-trigger" aria-label="Filter stock by category">
                  <Select.Value />
                  <Select.Icon>
                    <ChevronDown />
                  </Select.Icon>
                </Select.Trigger>
                <Select.Portal>
                  <Select.Positioner sideOffset={6} align="end">
                    <Select.Popup className="select-popup">
                      <Select.List>
                        {stockCategoryFilters.map((filter) => (
                          <Select.Item className="select-item" key={filter.value} value={filter.value}>
                            <Select.ItemText>{filter.label}</Select.ItemText>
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
              <Select.Root<StockStatusFilter>
                value={stockStatus}
                onValueChange={(value) => {
                  if (value) {
                    setStockStatus(value)
                    setStockPage(0)
                  }
                }}
                items={stockStatusFilters}
              >
                <Select.Trigger className="filter-select-trigger" aria-label="Filter stock by status">
                  <Select.Value />
                  <Select.Icon>
                    <ChevronDown />
                  </Select.Icon>
                </Select.Trigger>
                <Select.Portal>
                  <Select.Positioner sideOffset={6} align="end">
                    <Select.Popup className="select-popup">
                      <Select.List>
                        {stockStatusFilters.map((filter) => (
                          <Select.Item className="select-item" key={filter.value} value={filter.value}>
                            <Select.ItemText>{filter.label}</Select.ItemText>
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
              <ActionButton href="/procurement"><Plus /> Receive Stock</ActionButton>
            </div>
          </div>
          <div className="table-head stock-head">
            <span>PRODUCT</span>
            <span>LOCATION</span>
            <span>ON HAND</span>
            <span>RESERVED</span>
            <span>AVAILABLE</span>
            <span>REORDER</span>
            <span>STATUS</span>
          </div>
          {stockItemsQuery.isLoading && (
            <div className="table-empty">Loading stock items...</div>
          )}
          {stockItemsQuery.isError && (
            <div className="table-empty">Stock items could not be loaded.</div>
          )}
          {!stockItemsQuery.isLoading && !stockItemsQuery.isError && filtered.length === 0 && (
            <div className="table-empty">No stock items match your filters.</div>
          )}
          {filtered.map((item) => (
            <div className="stock-row" key={item.id}>
              <div className="product">
                <div className="product-icon"><GlassWater /></div>
                <div><strong>{item.name}</strong><small>{displaySkuSuffix(item.sku)}</small></div>
              </div>
              <span>{item.location}</span>
              <strong>{item.onHand}</strong>
              <span>{item.reserved}</span>
              <strong>{item.available}</strong>
              <span>{item.reorder}</span>
              <StatusBadge>{item.status}</StatusBadge>
            </div>
          ))}
          <div className="table-footer">
            Showing {stockItemsPage && filtered.length ? stockItemsPage.page * stockItemsPage.size + 1 : 0}-{stockItemsPage ? stockItemsPage.page * stockItemsPage.size + filtered.length : 0} of {stockItemsPage?.totalElements ?? 0} stock records
            <span>
              <button disabled={!stockItemsPage || stockItemsPage.first} onClick={() => setStockPage(Math.max(0, stockPage - 1))}>Prev</button>
              <button disabled={!stockItemsPage || stockItemsPage.last} onClick={() => setStockPage(stockPage + 1)}>Next</button>
            </span>
          </div>
        </Panel>
      ) : activeTab === 'Movements' ? (
        <div className="inventory-tab-workspace">
          <Panel
            title="Stock Movement Ledger"
            countLabel={`${filteredMovements.length} MOVEMENTS`}
            actions={<ActionButton><FileText /> Export Ledger</ActionButton>}
          >
            <div className="inventory-toolbar movement-toolbar">
              <label className="table-search">
                <Search />
                <input
                  value={movementQuery}
                  onChange={(event) => { setMovementQuery(event.target.value); setMovementPage(0) }}
                  placeholder="Search product..."
                />
              </label>
              <div className="table-filters">
                <Select.Root<MovementTypeFilter>
                  value={movementType}
                  onValueChange={(value) => { if (value) { setMovementType(value); setMovementPage(0) } }}
                  items={movementTypeFilters}
                >
                  <Select.Trigger className="filter-select-trigger" aria-label="Filter movements by movement type">
                    <Select.Value />
                    <Select.Icon><ChevronDown /></Select.Icon>
                  </Select.Trigger>
                  <Select.Portal>
                    <Select.Positioner sideOffset={6} align="end">
                      <Select.Popup className="select-popup">
                        <Select.List>
                          {movementTypeFilters.map((filter) => (
                            <Select.Item className="select-item" key={filter.value} value={filter.value}>
                              <Select.ItemText>{filter.label}</Select.ItemText>
                              <Select.ItemIndicator className="select-item-indicator"><Check /></Select.ItemIndicator>
                            </Select.Item>
                          ))}
                        </Select.List>
                      </Select.Popup>
                    </Select.Positioner>
                  </Select.Portal>
                </Select.Root>
                <Select.Root<MovementLocationFilter>
                  value={movementLocation}
                  onValueChange={(value) => { if (value) { setMovementLocation(value); setMovementPage(0) } }}
                  items={movementLocationFilters}
                >
                  <Select.Trigger className="filter-select-trigger" aria-label="Filter movements by location">
                    <Select.Value />
                    <Select.Icon><ChevronDown /></Select.Icon>
                  </Select.Trigger>
                  <Select.Portal>
                    <Select.Positioner sideOffset={6} align="end">
                      <Select.Popup className="select-popup">
                        <Select.List>
                          {movementLocationFilters.map((filter) => (
                            <Select.Item className="select-item" key={filter.value} value={filter.value}>
                              <Select.ItemText>{filter.label}</Select.ItemText>
                              <Select.ItemIndicator className="select-item-indicator"><Check /></Select.ItemIndicator>
                            </Select.Item>
                          ))}
                        </Select.List>
                      </Select.Popup>
                    </Select.Positioner>
                  </Select.Portal>
                </Select.Root>
                <Select.Root<MovementDirectionFilter>
                  value={movementDirection}
                  onValueChange={(value) => { if (value) { setMovementDirection(value); setMovementPage(0) } }}
                  items={movementDirectionFilters}
                >
                  <Select.Trigger className="filter-select-trigger" aria-label="Filter movements by direction">
                    <Select.Value />
                    <Select.Icon><ChevronDown /></Select.Icon>
                  </Select.Trigger>
                  <Select.Portal>
                    <Select.Positioner sideOffset={6} align="end">
                      <Select.Popup className="select-popup">
                        <Select.List>
                          {movementDirectionFilters.map((filter) => (
                            <Select.Item className="select-item" key={filter.value} value={filter.value}>
                              <Select.ItemText>{filter.label}</Select.ItemText>
                              <Select.ItemIndicator className="select-item-indicator"><Check /></Select.ItemIndicator>
                            </Select.Item>
                          ))}
                        </Select.List>
                      </Select.Popup>
                    </Select.Positioner>
                  </Select.Portal>
                </Select.Root>
                <label className="date-picker-filter">
                  <input
                    aria-label="Filter movements by date"
                    type="date"
                    value={movementDate}
                    onChange={(event) => { setMovementDate(event.target.value); setMovementPage(0) }}
                  />
                </label>
              </div>
            </div>
            <div className="movement-table-scroll">
              <div className="table-head movement-head">
                <span>DATE & TIME</span>
                <span>PRODUCT</span>
                <span>LOCATION</span>
                <span>MOVEMENT</span>
                <span>DIRECTION</span>
                <span>QTY</span>
                <span>REFERENCE</span>
                <span>USER</span>
              </div>
              {stockMovementsQuery.isLoading && (
                <div className="table-empty">Loading stock movements...</div>
              )}
              {stockMovementsQuery.isError && (
                <div className="table-empty">Stock movements could not be loaded.</div>
              )}
              {!stockMovementsQuery.isLoading && !stockMovementsQuery.isError && filteredMovements.length === 0 && (
                <div className="table-empty">No stock movements match your filters.</div>
              )}
              {filteredMovements.map((row) => (
                (() => {
                  const reasonLabel = row.type === 'Adjustment' ? adjustmentReasonLabel(row.reason) : ''

                  return (
                    <div className="movement-row" key={row.id}>
                      <span>{row.date}</span>
                      <strong>{row.product}</strong>
                      <span>{row.location}</span>
                      <span className="movement-type-cell">
                        <span className="movement-status-badge" style={stockMovementTypeStyles[row.type]}>
                          {row.type}
                        </span>
                        {reasonLabel && (
                          <small className="movement-reason-chip">{reasonLabel}</small>
                        )}
                      </span>
                      <span className="movement-status-badge" style={stockMovementDirectionStyles[row.direction]}>
                        {row.direction}
                      </span>
                      <b className={row.quantity.startsWith('-') ? 'red-text' : 'green-text'}>{row.quantity}</b>
                      <span className="amber-text">{row.reference}</span>
                      <span>{row.ownerId}</span>
                    </div>
                  )
                })()
              ))}
            </div>
            <div className="table-footer">
              Showing {movementStart}-{movementEnd} of {stockMovementsPage?.totalElements ?? 0} movements
              <span>
                <button disabled={!stockMovementsPage || stockMovementsPage.first} onClick={() => setMovementPage(Math.max(0, movementPage - 1))}>Prev</button>
                <button disabled={!stockMovementsPage || stockMovementsPage.last} onClick={() => setMovementPage(movementPage + 1)}>Next</button>
              </span>
            </div>
            <p className="card-explainer">Movements are generated automatically when procurement is received, transfers are completed, sales are finalized, or adjustments are approved.</p>
          </Panel>
        </div>
      ) : activeTab === 'Transfers' ? (
        <div className="inventory-tab-workspace">
          <InventoryMovementFormView mode="transfer" />
        </div>
      ) : activeTab === 'Adjustments' && isAdmin ? (
        <div className="inventory-tab-workspace">
          <InventoryMovementFormView mode="adjustment" />
        </div>
      ) : null}
    </>
  )
}

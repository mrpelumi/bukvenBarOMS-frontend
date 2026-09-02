'use client'

import { useState } from 'react'
import { Select } from '@base-ui/react/select'
import { TriangleAlert as AlertTriangle, ArrowDownRight, Box, Check, ChevronDown, FileText, GlassWater, Package, Plus, Search, Truck, WalletCards } from 'lucide-react'
import { PageHeader } from '@/components/ui/page-header'
import { Panel } from '@/components/ui/panel'
import { StatCard } from '@/components/ui/stat-card'
import { StatusBadge } from '@/components/ui/status-badge'
import { ActionButton } from '@/components/ui/action-button'
import { InventoryMovementFormView } from '@/components/views/inventory-movement-form-view'
import { HorizontalMetricChart, VerticalMetricChart } from '@/components/ui/nivo-charts'
import { stockRows, movementRows, topMovingProducts } from '@/lib/data'

const tabs = ['Overview', 'Stock', 'Movements', 'Transfers', 'Adjustments']
type MovementPeriod = '7-days' | '4-weeks' | '6-months'
type StockCategoryFilter = 'all' | 'Beer' | 'Mixers' | 'Spirits' | 'Water'
type StockStatusFilter = 'all' | 'Low' | 'Critical' | 'In Stock' | 'Out of Stock'
type MovementTypeFilter = 'all' | 'Sale' | 'Purchase Receipt' | 'Transfer In' | 'Transfer Out' | 'Adjustment'
type MovementLocationFilter = 'all' | 'Cold Storage' | 'Main Bar'
type MovementDirectionFilter = 'all' | 'In' | 'Out'

const movementPeriods: Array<{
  value: MovementPeriod
  label: string
  bars: number[]
  labels: string[]
}> = [
  {
    value: '7-days',
    label: 'Last 7 days',
    bars: [46, 64, 58, 82, 71, 92, 68],
    labels: ['Aug 16', 'Aug 17', 'Aug 18', 'Aug 19', 'Aug 20', 'Aug 21', 'Aug 22'],
  },
  {
    value: '4-weeks',
    label: 'Last 4 weeks',
    bars: [62, 74, 58, 88],
    labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
  },
  {
    value: '6-months',
    label: 'Last 6 months',
    bars: [52, 66, 59, 78, 85, 70],
    labels: ['Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug'],
  },
]
const stockCategoryFilters: Array<{ value: StockCategoryFilter, label: string }> = [
  { value: 'all', label: 'All Categories' },
  { value: 'Beer', label: 'Beer' },
  { value: 'Mixers', label: 'Mixers' },
  { value: 'Spirits', label: 'Spirits' },
  { value: 'Water', label: 'Water' },
]
const stockStatusFilters: Array<{ value: StockStatusFilter, label: string }> = [
  { value: 'all', label: 'All Statuses' },
  { value: 'Low', label: 'Low' },
  { value: 'Critical', label: 'Critical' },
  { value: 'In Stock', label: 'In Stock' },
  { value: 'Out of Stock', label: 'Out of Stock' },
]
const movementTypeFilters: Array<{ value: MovementTypeFilter, label: string }> = [
  { value: 'all', label: 'All Movements' },
  { value: 'Sale', label: 'Sale' },
  { value: 'Purchase Receipt', label: 'Purchase Receipt' },
  { value: 'Transfer In', label: 'Transfer In' },
  { value: 'Transfer Out', label: 'Transfer Out' },
  { value: 'Adjustment', label: 'Adjustment' },
]
const movementLocationFilters: Array<{ value: MovementLocationFilter, label: string }> = [
  { value: 'all', label: 'All Locations' },
  { value: 'Cold Storage', label: 'Cold Storage' },
  { value: 'Main Bar', label: 'Main Bar' },
]
const movementDirectionFilters: Array<{ value: MovementDirectionFilter, label: string }> = [
  { value: 'all', label: 'All Directions' },
  { value: 'In', label: 'In' },
  { value: 'Out', label: 'Out' },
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

export function InventoryView() {
  const [tab, setTab] = useState('Overview')
  const [query, setQuery] = useState('')
  const [movementQuery, setMovementQuery] = useState('')
  const [movementType, setMovementType] = useState<MovementTypeFilter>('all')
  const [movementLocation, setMovementLocation] = useState<MovementLocationFilter>('all')
  const [movementDirection, setMovementDirection] = useState<MovementDirectionFilter>('all')
  const [movementDate, setMovementDate] = useState('')
  const [movementPage, setMovementPage] = useState(1)
  const [movementPeriod, setMovementPeriod] = useState<MovementPeriod>('7-days')
  const [stockCategory, setStockCategory] = useState<StockCategoryFilter>('all')
  const [stockStatus, setStockStatus] = useState<StockStatusFilter>('all')
  const selectedMovementPeriod = movementPeriods.find((period) => period.value === movementPeriod) ?? movementPeriods[0]
  const stockMovementData = selectedMovementPeriod.labels.map((label, index) => ({
    label,
    value: selectedMovementPeriod.bars[index],
    color: index % 2 === 0 ? 'stock' as const : 'revenue' as const,
  }))
  const topMovingProductData = topMovingProducts.map((name, index) => ({
    label: name,
    value: 148 - index * 19,
    color: index % 2 === 0 ? 'stock' as const : 'revenue' as const,
  }))
  const filtered = stockRows.filter((item) =>
    `${item.name} ${item.sku} ${item.location}`.toLowerCase().includes(query.toLowerCase()) &&
    (stockCategory === 'all' || item.category === stockCategory) &&
    (stockStatus === 'all' || item.status === stockStatus)
  )
  const filteredMovements = movementRows.filter((row) =>
    row.product.toLowerCase().includes(movementQuery.toLowerCase()) &&
    (movementType === 'all' || row.type === movementType) &&
    (movementLocation === 'all' || row.location === movementLocation) &&
    (movementDirection === 'all' || row.direction === movementDirection) &&
    (!movementDate || movementDateInputValue(row.date) === movementDate)
  )
  const movementPageSize = 10
  const movementPageCount = Math.max(1, Math.ceil(filteredMovements.length / movementPageSize))
  const currentMovementPage = Math.min(movementPage, movementPageCount)
  const paginatedMovements = filteredMovements.slice((currentMovementPage - 1) * movementPageSize, currentMovementPage * movementPageSize)
  const movementStart = filteredMovements.length ? (currentMovementPage - 1) * movementPageSize + 1 : 0
  const movementEnd = Math.min(currentMovementPage * movementPageSize, filteredMovements.length)

  return (
    <>
      <PageHeader
        eyebrow="Stock Control"
        title={`Inventory — ${tab}`}
        description="Monitor stock levels, movements, and inventory health across locations."
        action={
          <div className="inventory-actions">
            <ActionButton><FileText /> Export</ActionButton>
          </div>
        }
      />
      <div className="inventory-tabs">
        {tabs.map((item) => (
          <button className={tab === item ? 'active' : ''} onClick={() => setTab(item)} key={item}>
            {item}
          </button>
        ))}
      </div>

      {tab === 'Overview' ? (
        <>
          <div className="stats-grid inventory-overview-kpis">
            <StatCard title="Stock Value" value="₦24.8M" detail="Estimated value on hand" tone="amber" icon={WalletCards} trend="up" />
            <StatCard title="Units on Hand" value="4,280" detail="Physical quantity held" tone="blue" icon={Package} />
            <StatCard title="Low Stock" value="18" detail="At or below reorder level" tone="red" icon={AlertTriangle} trend="down" />
            <StatCard title="Out of Stock" value="6" detail="Products unavailable" tone="red" icon={Box} trend="down" />
            <StatCard title="Stock Received" value="+2,450" detail="Units in period" tone="green" icon={Truck} trend="up" />
            <StatCard title="Stock Issued" value="−3,180" detail="Units out in period" tone="blue" icon={ArrowDownRight} trend="down" />
          </div>
          <div className="inventory-chart-grid">
            <Panel
              title="Stock Movement Trend"
              selectChip={
                <Select.Root<MovementPeriod>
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
              <VerticalMetricChart data={stockMovementData} valueFormatter={(value) => value.toLocaleString()} />
              <p className="card-explainer">Compares stock received vs issued to reveal whether consumption outpaces replenishment.</p>
            </Panel>
            <Panel title="Top Moving Products">
              <HorizontalMetricChart data={topMovingProductData} valueFormatter={(value) => value.toLocaleString()} />
            </Panel>
          </div>
        </>
      ) : tab === 'Stock' ? (
        <Panel title="">
          <div className="inventory-toolbar">
            <label className="table-search">
              <Search />
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search product, SKU or barcode..." />
            </label>
            <div className="table-filters">
              <Select.Root<StockCategoryFilter>
                value={stockCategory}
                onValueChange={(value) => value && setStockCategory(value)}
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
                onValueChange={(value) => value && setStockStatus(value)}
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
          {filtered.map((item) => (
            <div className="stock-row" key={item.sku}>
              <div className="product">
                <div className="product-icon"><GlassWater /></div>
                <div><strong>{item.name}</strong><small>{item.sku}</small></div>
              </div>
              <span>{item.location}</span>
              <strong>{item.onHand}</strong>
              <span>{item.reserved}</span>
              <strong>{item.onHand - item.reserved}</strong>
              <span>{item.reorder}</span>
              <StatusBadge>{item.status}</StatusBadge>
            </div>
          ))}
          <div className="table-footer">
            Showing 1–{filtered.length} of 128 stock records
            <span><button disabled>Prev</button><button>Next</button></span>
          </div>
        </Panel>
      ) : tab === 'Movements' ? (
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
                  onChange={(event) => { setMovementQuery(event.target.value); setMovementPage(1) }}
                  placeholder="Search product..."
                />
              </label>
              <div className="table-filters">
                <Select.Root<MovementTypeFilter>
                  value={movementType}
                  onValueChange={(value) => { if (value) { setMovementType(value); setMovementPage(1) } }}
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
                  onValueChange={(value) => { if (value) { setMovementLocation(value); setMovementPage(1) } }}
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
                  onValueChange={(value) => { if (value) { setMovementDirection(value); setMovementPage(1) } }}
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
                    onChange={(event) => { setMovementDate(event.target.value); setMovementPage(1) }}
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
              {paginatedMovements.map((row) => (
                <div className="movement-row" key={`${row.reference}-${row.location}-${row.quantity}`}>
                  <span>{row.date}</span>
                  <strong>{row.product}</strong>
                  <span>{row.location}</span>
                  <StatusBadge>{row.type}</StatusBadge>
                  <StatusBadge>{row.direction}</StatusBadge>
                  <b className={row.quantity.startsWith('-') ? 'red-text' : 'green-text'}>{row.quantity}</b>
                  <span className="amber-text">{row.reference}</span>
                  <span>{row.user}</span>
                </div>
              ))}
            </div>
            <div className="table-footer">
              Showing {movementStart}-{movementEnd} of {filteredMovements.length} movements
              <span>
                <button disabled={currentMovementPage === 1} onClick={() => setMovementPage(Math.max(1, currentMovementPage - 1))}>Prev</button>
                <button disabled={currentMovementPage === movementPageCount} onClick={() => setMovementPage(Math.min(movementPageCount, currentMovementPage + 1))}>Next</button>
              </span>
            </div>
            <p className="card-explainer">Movements are generated automatically when procurement is received, transfers are completed, sales are finalized, or adjustments are approved.</p>
          </Panel>
        </div>
      ) : tab === 'Transfers' ? (
        <div className="inventory-tab-workspace">
          <InventoryMovementFormView mode="transfer" />
        </div>
      ) : tab === 'Adjustments' ? (
        <div className="inventory-tab-workspace">
          <InventoryMovementFormView mode="adjustment" />
        </div>
      ) : null}
    </>
  )
}

import { ArrowRight, CreditCard, WalletCards, Box, GlassWater } from 'lucide-react'
import type { Product, SalesItem, SaleRecord, Order, StockRow, MovementRow, ExpenseRecord, AuditRecord, ProcurementRequest } from './types'

export const productImage =
  'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/product%20detail-pwN07uewRoIkSnkatJr8riRTgT88c0.png'

export const products: Product[] = [
  { id: 'PRD-1042', name: 'Don Julio 1942', category: 'Spirits', cost: '350,000', selling: '850,000', status: 'Active' },
  { id: 'PRD-2015', name: 'Dom Pérignon Luminous', category: 'Champagne', cost: '420,000', selling: '1,200,000', status: 'Active' },
  { id: 'PRD-1099', name: 'Hennessy XO', category: 'Spirits', cost: '280,000', selling: '600,000', status: 'Active' },
  { id: 'PRD-3045', name: 'Whispering Angel Rosé', category: 'Wine', cost: '45,000', selling: '120,000', status: 'Disabled' },
  { id: 'PRD-4011', name: 'Red Bull Energy Drink', category: 'Mixers', cost: '1,500', selling: '4,000', status: 'Active' },
]

export const salesItems: SalesItem[] = [
  { name: 'Don Julio 1942', sku: 'DJ-1942-750', qty: 2, price: 850000, icon: GlassWater },
  { name: 'Moët & Chandon Ice Impérial', sku: 'MC-ICE-750', qty: 1, price: 220000, icon: GlassWater },
]

export const recentSales: SaleRecord[] = [
  { id: 'SAL-1048', product: 'Dom Pérignon Vintage 2012', venue: 'VIP Lounge', date: 'Aug 21, 2026 · 11:42 PM', amount: '₦450,000', status: 'Completed' },
  { id: 'SAL-1047', product: 'Don Julio 1942', venue: 'Main Floor', date: 'Aug 21, 2026 · 10:18 PM', amount: '₦850,000', status: 'Completed' },
  { id: 'SAL-1046', product: 'Whispering Angel Rosé', venue: 'Terrace', date: 'Aug 21, 2026 · 9:56 PM', amount: '₦120,000', status: 'Completed' },
  { id: 'SAL-1045', product: 'Hennessy XO', venue: 'Main Floor', date: 'Aug 21, 2026 · 8:31 PM', amount: '₦600,000', status: 'Completed' },
]

export const procurementLineItems = [
  { code: 'LMN', name: 'Fresh Lemons (Crate)', price: '₦225,000', qty: 5, unitPrice: '₦45,000' },
  { code: 'LME', name: 'Fresh Limes (Crate)', price: '₦416,000', qty: 5, unitPrice: '₦83,200' },
  { code: 'MNT', name: 'Mint Leaves (Bulk)', price: '₦106,500', qty: 3, unitPrice: '₦35,500' },
  { code: 'BRL', name: 'Cocktail Cherries (Jar)', price: '₦98,000', qty: 4, unitPrice: '₦24,500' },
  { code: 'ICE', name: 'Artisan Ice Bags', price: '₦72,000', qty: 12, unitPrice: '₦6,000' },
  { code: 'SRP', name: 'Simple Syrup Bottles', price: '₦64,000', qty: 8, unitPrice: '₦8,000' },
]

export const spiritLineItems = [
  { code: 'DJL', name: 'Don Julio 1942', price: '₦4,200,000', qty: 12, unitPrice: '₦350,000' },
  { code: 'HXO', name: 'Hennessy XO', price: '₦2,800,000', qty: 10, unitPrice: '₦280,000' },
  { code: 'MAC', name: 'Macallan 18yr', price: '₦3,600,000', qty: 6, unitPrice: '₦600,000' },
  { code: 'BEL', name: 'Belvedere Vodka', price: '₦1,850,000', qty: 10, unitPrice: '₦185,000' },
]

export const orders: Order[] = [
  {
    po: '#PO-2024-089',
    supplier: 'Diageo Prestige',
    date: 'Aug 22, 2024',
    total: '₦12,450,000',
    status: 'RECEIVED',
    expectedDelivery: 'Aug 26, 2024 (10:00 AM)',
    receivingLocation: 'Cold Storage',
    items: spiritLineItems,
  },
  {
    po: '#PO-2024-090',
    supplier: 'Local Produce Co.',
    date: 'Aug 23, 2024',
    total: '₦845,500',
    status: 'SENT',
    expectedDelivery: 'Aug 26, 2024 (10:00 AM)',
    receivingLocation: 'Cold Storage',
    items: procurementLineItems,
  },
  {
    po: '#PO-2024-091',
    supplier: 'Moët Hennessy',
    date: 'Aug 24, 2024',
    total: '₦24,100,000',
    status: 'DRAFT',
    expectedDelivery: 'Aug 28, 2024 (12:00 PM)',
    receivingLocation: 'Cold Storage',
    items: [
      { code: 'DOM', name: 'Dom Pérignon Luminous', price: '₦12,600,000', qty: 30, unitPrice: '₦420,000' },
      { code: 'MOE', name: 'Moët & Chandon Ice Impérial', price: '₦6,600,000', qty: 30, unitPrice: '₦220,000' },
      { code: 'WAG', name: 'Whispering Angel Rosé', price: '₦4,900,000', qty: 70, unitPrice: '₦70,000' },
    ],
  },
  {
    po: '#PO-2024-092',
    supplier: 'Artisan Ice Suppliers',
    date: 'Aug 24, 2024',
    total: '₦320,000',
    status: 'SENT',
    expectedDelivery: 'Aug 25, 2024 (04:00 PM)',
    receivingLocation: 'Main Bar',
    items: [
      { code: 'ICE', name: 'Artisan Ice Bags', price: '₦240,000', qty: 40, unitPrice: '₦6,000' },
      { code: 'DRY', name: 'Dry Ice Blocks', price: '₦80,000', qty: 10, unitPrice: '₦8,000' },
    ],
  },
]

export const procurementRequests: ProcurementRequest[] = [
  {
    id: 'REQ-104',
    title: 'Premium Vodka Restock',
    requester: 'Main Bar',
    age: '2 hrs ago',
    priority: 'urgent',
    status: 'PENDING',
    date: 'Aug 24, 2024',
    supplier: 'Diageo Prestige',
    total: '₦4,820,000',
    expectedDelivery: 'Aug 25, 2024 (06:00 PM)',
    receivingLocation: 'Cold Storage',
    items: [
      { code: 'BEL', name: 'Belvedere Vodka', price: '₦1,850,000', qty: 10, unitPrice: '₦185,000' },
      { code: 'CIR', name: 'Ciroc Ultra Premium', price: '₦1,470,000', qty: 14, unitPrice: '₦105,000' },
      { code: 'GRE', name: 'Grey Goose', price: '₦1,500,000', qty: 12, unitPrice: '₦125,000' },
    ],
  },
  {
    id: 'REQ-105',
    title: 'Fresh Garnishes',
    requester: 'Main Bar',
    age: '5 hrs ago',
    priority: 'standard',
    status: 'PENDING',
    date: 'Aug 24, 2024',
    supplier: 'Local Produce Co.',
    total: '₦845,500',
    expectedDelivery: 'Aug 26, 2024 (10:00 AM)',
    receivingLocation: 'Main Bar',
    items: procurementLineItems,
  },
]

export const stockRows: StockRow[] = [
  { name: 'Heineken Lager', sku: 'BEER-HEI-330', category: 'Beer', location: 'Main Bar', onHand: 20, reserved: 4, reorder: 50, status: 'Critical' },
  { name: 'Coke Classic', sku: 'SOFT-COK-330', category: 'Mixers', location: 'Cold Storage', onHand: 8, reserved: 2, reorder: 30, status: 'Critical' },
  { name: 'Red Bull Energy', sku: 'MIX-RB-250', category: 'Mixers', location: 'Main Bar', onHand: 25, reserved: 5, reorder: 40, status: 'Low' },
  { name: 'Macallan 18yr', sku: 'SPI-MAC-750', category: 'Spirits', location: 'Cold Storage', onHand: 64, reserved: 12, reorder: 18, status: 'In Stock' },
  { name: 'Evian Water', sku: 'WAT-EVI-500', category: 'Water', location: 'Cold Storage', onHand: 120, reserved: 20, reorder: 40, status: 'In Stock' },
]

export const movementRows: MovementRow[] = [
  {
    date: 'Aug 22, 2026 · 09:14',
    product: 'Heineken Lager',
    location: 'Main Bar',
    type: 'Sale',
    direction: 'Out',
    quantity: '-12',
    reference: 'SAL-BAT-1048',
    user: 'Cashier',
    reason: 'Finalized sales batch',
  },
  {
    date: 'Aug 21, 2026 · 18:05',
    product: 'Red Bull Energy',
    location: 'Cold Storage',
    type: 'Purchase Receipt',
    direction: 'In',
    quantity: '+48',
    reference: 'PO-1042',
    user: 'Inventory Officer',
    reason: 'Procurement received',
  },
  {
    date: 'Aug 21, 2026 · 15:40',
    product: 'Macallan 18yr',
    location: 'Cold Storage',
    type: 'Transfer Out',
    direction: 'Out',
    quantity: '-8',
    reference: 'TR-0034',
    user: 'Bar Manager',
    reason: 'Cold Storage to Main Bar',
  },
  {
    date: 'Aug 21, 2026 · 15:40',
    product: 'Macallan 18yr',
    location: 'Main Bar',
    type: 'Transfer In',
    direction: 'In',
    quantity: '+8',
    reference: 'TR-0034',
    user: 'Bar Manager',
    reason: 'Cold Storage to Main Bar',
  },
  {
    date: 'Aug 20, 2026 · 21:12',
    product: 'Coke Classic',
    location: 'Main Bar',
    type: 'Adjustment',
    direction: 'Out',
    quantity: '-6',
    reference: 'ADJ-0118',
    user: 'Inventory Officer',
    reason: 'Damage variance approved',
  },
]

export const topMovingProducts = ['Heineken Lager', 'Coke Classic', 'Red Bull Energy', 'Don Julio 1942', 'Evian Water']

export const paymentMethods = [
  { label: 'POS / Card', amount: '1,700,000', icon: CreditCard },
  { label: 'Cash', amount: '440,000', icon: WalletCards },
  { label: 'Transfer', amount: '0', icon: ArrowRight },
]

export const expenseRecords: ExpenseRecord[] = [
  { id: 'EXP-2026-041', category: 'Utilities', description: 'Diesel for backup generator', location: 'Main Location', method: 'Bank Transfer', amount: '₦380,000', status: 'Submitted', requester: 'Finance Officer' },
  { id: 'EXP-2026-040', category: 'Operations', description: 'Ice blocks and bar consumables', location: 'Main Bar', method: 'Cash', amount: '₦92,500', status: 'Approved', requester: 'Bar Manager' },
  { id: 'EXP-2026-039', category: 'Repairs', description: 'Cold room compressor service', location: 'Cold Room', method: 'POS / Card', amount: '₦245,000', status: 'Paid', requester: 'Inventory Officer' },
  { id: 'EXP-2026-038', category: 'Marketing', description: 'Friday event promotion', location: 'Terrace', method: 'Online Payment', amount: '₦160,000', status: 'Rejected', requester: 'Event Manager' },
]

export const auditRecords: AuditRecord[] = [
  { id: 'AUD-9192', actor: 'Procurement Officer', action: 'Created purchase order', module: 'Procurement', reference: 'PO-2024-092', time: 'Aug 30, 2026 · 16:44', status: 'Draft' },
  { id: 'AUD-9191', actor: 'Finance Officer', action: 'Created expense request', module: 'Expenses', reference: 'EXP-2026-041', time: 'Aug 30, 2026 · 15:22', status: 'Submitted' },
  { id: 'AUD-9190', actor: 'Bar Manager', action: 'Created stock transfer', module: 'Inventory', reference: 'TR-0034', time: 'Aug 30, 2026 · 14:05', status: 'Completed' },
  { id: 'AUD-9189', actor: 'Inventory Officer', action: 'Created stock adjustment', module: 'Inventory', reference: 'ADJ-0118', time: 'Aug 30, 2026 · 13:48', status: 'Submitted' },
  { id: 'AUD-9188', actor: 'Cashier', action: 'Created sales batch', module: 'Sales', reference: 'SAL-BAT-1048', time: 'Aug 30, 2026 · 12:31', status: 'Draft' },
  { id: 'AUD-9187', actor: 'Cashier', action: 'Finalized sales batch', module: 'Sales', reference: 'SAL-BAT-1048', time: 'Aug 30, 2026 · 12:46', status: 'Completed' },
  { id: 'AUD-9186', actor: 'System', action: 'Posted sales stock movement', module: 'Inventory', reference: 'SAL-BAT-1048', time: 'Aug 30, 2026 · 12:47', status: 'Completed' },
  { id: 'AUD-9185', actor: 'Inventory Officer', action: 'Recorded procurement receipt', module: 'Procurement', reference: 'PO-2024-090', time: 'Aug 29, 2026 · 18:10', status: 'Received' },
  { id: 'AUD-9184', actor: 'System', action: 'Posted procurement stock movement', module: 'Inventory', reference: 'PO-2024-090', time: 'Aug 29, 2026 · 18:11', status: 'Completed' },
  { id: 'AUD-9183', actor: 'General Manager', action: 'Approved expense', module: 'Expenses', reference: 'EXP-2026-040', time: 'Aug 29, 2026 · 17:32', status: 'Approved' },
  { id: 'AUD-9182', actor: 'Finance Officer', action: 'Added payment and receipt details', module: 'Expenses', reference: 'EXP-2026-040', time: 'Aug 29, 2026 · 17:40', status: 'Paid' },
  { id: 'AUD-9181', actor: 'Catalog Manager', action: 'Created product', module: 'Products', reference: 'PRD-4011', time: 'Aug 29, 2026 · 11:25', status: 'Active' },
  { id: 'AUD-9180', actor: 'Procurement Officer', action: 'Updated purchase order', module: 'Procurement', reference: 'PO-2024-091', time: 'Aug 28, 2026 · 16:18', status: 'Draft' },
  { id: 'AUD-9179', actor: 'Inventory Officer', action: 'Submitted count variance', module: 'Inventory', reference: 'ADJ-0117', time: 'Aug 28, 2026 · 09:54', status: 'Submitted' },
]

export { Box, GlassWater }

import type { LucideIcon } from 'lucide-react'

export type NavRoute = {
  label: string
  href: string
  icon: LucideIcon
}

export type Product = {
  id: string
  name: string
  category: string
  cost: string
  selling: string
  status: 'Active' | 'Disabled'
}

export type SalesItem = {
  name: string
  sku: string
  qty: number
  price: number
  icon: LucideIcon
}

export type SaleRecord = {
  id: string
  product: string
  venue: string
  date: string
  amount: string
  status: string
}

export type Order = {
  po: string
  supplier: string
  date: string
  total: string
  status: string
  expectedDelivery: string
  receivingLocation: string
  items: ProcurementLineItem[]
}

export type ProcurementLineItem = {
  code: string
  name: string
  price: string
  qty: number
  unitPrice: string
}

export type ProcurementRequest = {
  id: string
  title: string
  requester: string
  age: string
  priority: 'urgent' | 'standard'
  status: string
  date: string
  supplier: string
  total: string
  expectedDelivery: string
  receivingLocation: string
  items: ProcurementLineItem[]
}

export type StockRow = {
  name: string
  sku: string
  category: string
  location: string
  onHand: number
  reserved: number
  reorder: number
  status: string
}

export type MovementRow = {
  date: string
  product: string
  location: string
  type: string
  direction: 'In' | 'Out'
  quantity: string
  reference: string
  user: string
  reason: string
}

export type ExpenseRecord = {
  id: string
  category: string
  description: string
  location: string
  method: string
  amount: string
  status: string
  requester: string
}

export type AuditRecord = {
  id: string
  actor: string
  action: string
  module: string
  reference: string
  time: string
  status: string
}

export type StatTone = 'amber' | 'red' | 'blue' | 'green'

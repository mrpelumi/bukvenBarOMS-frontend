'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { CreditCard, FileText, GlassWater, LayoutDashboard, Package, Plus, ReceiptText, ShoppingCart, Tags, X } from 'lucide-react'
import { nonAdminHomePath } from '@/lib/auth/access'
import type { NavRoute } from '@/lib/types'

type AppNavRoute = NavRoute & {
  adminOnly?: boolean
  nonAdminOnly?: boolean
}

const navItems: AppNavRoute[] = [
  { label: 'Dashboard', href: '/reports/dashboard', icon: LayoutDashboard, adminOnly: true },
  { label: 'Sales', href: '/sales', icon: CreditCard, adminOnly: true },
  { label: 'Sales Transactions', href: nonAdminHomePath, icon: CreditCard, nonAdminOnly: true },
  { label: 'Inventory', href: '/inventory', icon: Package },
  { label: 'Products', href: '/products', icon: GlassWater },
  { label: 'Product Categories', href: '/products/categories', icon: Tags, adminOnly: true },
  { label: 'Procurement', href: '/procurement', icon: ShoppingCart, adminOnly: true },
  { label: 'Expenses', href: '/expenses', icon: ReceiptText, adminOnly: true },
  { label: 'Reports', href: '/reports', icon: FileText, adminOnly: true },
]

type Props = {
  isAdmin: boolean
  mobileOpen: boolean
  onClose: () => void
}

export function Sidebar({ isAdmin, mobileOpen, onClose }: Props) {
  const pathname = usePathname()
  const visibleNavItems = navItems.filter((item) => {
    if (item.adminOnly && !isAdmin) {
      return false
    }

    if (item.nonAdminOnly && isAdmin) {
      return false
    }

    return true
  })

  return (
    <aside className={`sidebar ${mobileOpen ? 'open' : ''}`}>
      <div className="brand">
        <div className="brand-mark">B</div>
        <div>
          <div className="brand-name">BUKVEN</div>
          <div className="brand-sub">Operations Suite</div>
        </div>
      </div>
      <button className="mobile-close" onClick={onClose} aria-label="Close menu">
        <X />
      </button>
      <nav className="side-nav" aria-label="Primary navigation">
        {visibleNavItems.map(({ label, href, icon: Icon }) => {
          const isActive = href === '/'
            ? pathname === '/'
            : pathname === href || (
              pathname.startsWith(`${href}/`) &&
              !(href === '/products' && pathname.startsWith('/products/categories')) &&
              !(href === '/reports' && pathname.startsWith('/reports/dashboard'))
            )

          return (
            <Link
              key={label}
              href={href}
              className={`nav-item ${isActive ? 'active' : ''}`}
              onClick={onClose}
            >
              <Icon />
              <span>{label}</span>
            </Link>
          )
        })}
      </nav>
      <div className="side-bottom">
        <Link className="batch-button" href="/sales/batch" onClick={onClose}>
          <Plus /> New Batch
        </Link>
      </div>
    </aside>
  )
}

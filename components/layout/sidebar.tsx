'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { ClipboardCheck, CreditCard, FileText, GlassWater, LayoutDashboard, Package, Plus, ReceiptText, Settings, ShoppingCart, X } from 'lucide-react'
import type { NavRoute } from '@/lib/types'

const navItems: NavRoute[] = [
  { label: 'Dashboard', href: '/', icon: LayoutDashboard },
  { label: 'Sales', href: '/sales', icon: CreditCard },
  { label: 'Inventory', href: '/inventory', icon: Package },
  { label: 'Products', href: '/products', icon: GlassWater },
  { label: 'Procurement', href: '/procurement', icon: ShoppingCart },
  { label: 'Expenses', href: '/expenses', icon: ReceiptText },
  { label: 'Reports', href: '/reports', icon: FileText },
  { label: 'Audit', href: '/audit', icon: ClipboardCheck },
]

type Props = {
  mobileOpen: boolean
  onClose: () => void
}

export function Sidebar({ mobileOpen, onClose }: Props) {
  const pathname = usePathname()

  return (
    <aside className={`sidebar ${mobileOpen ? 'open' : ''}`}>
      <div className="brand">
        <div className="brand-mark">B</div>
        <div>
          <div className="brand-name">BUVEN</div>
          <div className="brand-sub">Operations Suite</div>
        </div>
      </div>
      <button className="mobile-close" onClick={onClose} aria-label="Close menu">
        <X />
      </button>
      <nav className="side-nav" aria-label="Primary navigation">
        {navItems.map(({ label, href, icon: Icon }) => {
          const isActive = href === '/' ? pathname === '/' : pathname.startsWith(href)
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
        <Link
          className={`nav-item ${pathname.startsWith('/settings') ? 'active' : ''}`}
          href="/settings"
          onClick={onClose}
        >
          <Settings />
          <span>Settings</span>
        </Link>
      </div>
    </aside>
  )
}

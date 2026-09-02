'use client'

import { useState } from 'react'
import { usePathname } from 'next/navigation'
import { Sidebar } from './sidebar'
import { Topbar } from './topbar'

type Props = {
  children: React.ReactNode
}

export function AppShell({ children }: Props) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const pathname = usePathname()

  const isQuietHeader =
    pathname.startsWith('/sales') ||
    pathname.startsWith('/products/new') ||
    pathname.startsWith('/products/')

  return (
    <div className={`app-shell ${isQuietHeader ? 'quiet-header-shell' : ''}`}>
      <Sidebar mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} />
      {mobileOpen && (
        <button className="scrim" onClick={() => setMobileOpen(false)} aria-label="Close navigation" />
      )}
      <div className="main-area">
        <Topbar onOpenMenu={() => setMobileOpen(true)} />
        <main className="content">{children}</main>
      </div>
    </div>
  )
}

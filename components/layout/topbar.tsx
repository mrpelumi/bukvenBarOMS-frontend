'use client'

import Link from 'next/link'
import { Bell, LogOut, Menu, Settings, UserRound } from 'lucide-react'

type Props = {
  onOpenMenu: () => void
}

export function Topbar({ onOpenMenu }: Props) {
  return (
    <header className="topbar">
      <button className="mobile-menu" onClick={onOpenMenu} aria-label="Open menu">
        <Menu />
      </button>
      <div className="venue-tabs" aria-hidden="true" />
      <div className="top-actions">
        <button className="icon-button" aria-label="Notifications">
          <Bell />
          <span className="notification-dot" />
        </button>
        <button className="icon-button" aria-label="Settings">
          <Settings />
        </button>
        <Link className="icon-button" href="/api/auth/logout" aria-label="Sign out">
          <LogOut />
        </Link>
        <div className="avatar">
          <UserRound />
        </div>
      </div>
    </header>
  )
}

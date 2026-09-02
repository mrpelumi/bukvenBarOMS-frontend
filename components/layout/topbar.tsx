'use client'

import { Bell, Menu, Settings, UserRound } from 'lucide-react'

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
        <div className="avatar">
          <UserRound />
        </div>
      </div>
    </header>
  )
}

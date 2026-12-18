'use client'

import { useMemo, useState } from 'react'
import { Bell, LogOut, Menu, Settings, UserRound } from 'lucide-react'
import Link from 'next/link'
import type { UserProfileResponse } from '@/lib/api/user-profile'

type Props = {
  onOpenMenu: () => void
  userProfile?: UserProfileResponse
  isAdmin: boolean
}

export function Topbar({ onOpenMenu, userProfile, isAdmin }: Props) {
  const [profileOpen, setProfileOpen] = useState(false)
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const displayName = userProfile?.displayName ?? ''
  const fullName = useMemo(() => {
    const name = [userProfile?.firstName, userProfile?.lastName]
      .filter(Boolean)
      .join(' ')

    return name || userProfile?.displayName || ''
  }, [userProfile?.displayName, userProfile?.firstName, userProfile?.lastName])
  const email = userProfile?.email ?? ''

  return (
    <header className="topbar">
      <button className="mobile-menu" onClick={onOpenMenu} aria-label="Open menu">
        <Menu />
      </button>
      <div className="venue-tabs" aria-hidden="true" />
      <div className="top-actions">
        <button className="icon-button" aria-label="Notifications" onClick={() => setNotificationsOpen(true)} type="button">
          <Bell />
          <span className="notification-dot" />
        </button>
        {isAdmin && <Link className="icon-button" aria-label="Settings" href="/settings">
          <Settings />
        </Link>}
        <div className="profile-menu">
          <button
            className="profile-trigger"
            disabled={!userProfile}
            aria-label={userProfile ? `Open account menu for ${displayName}` : 'Loading account profile'}
            aria-expanded={profileOpen}
            aria-haspopup="dialog"
            onClick={() => setProfileOpen((open) => !open)}
            type="button"
          >
            <span>
              {userProfile ? displayName : <span className="profile-name-skeleton" aria-hidden="true" />}
            </span>
            <span className="avatar">
              <UserRound />
            </span>
          </button>
          {profileOpen && userProfile && (
            <div className="profile-dropdown" role="dialog" aria-label="User profile">
              <div className="profile-dropdown-head">
                <span className="avatar">
                  <UserRound />
                </span>
                <div>
                  <strong>{fullName}</strong>
                  <small>{email}</small>
                </div>
              </div>
              {userProfile?.group && (
                <span className="profile-group">{userProfile.group.replace(/\/admin/gi, 'Admin')}</span>
              )}
              <a className="profile-logout" href="/api/auth/logout">
                <LogOut /> Sign out
              </a>
            </div>
          )}
        </div>
      </div>
      {notificationsOpen && (
        <div className="modal-backdrop" role="presentation">
          <div className="success-modal settings-modal" role="dialog" aria-modal="true" aria-labelledby="notifications-in-progress-title" aria-describedby="notifications-in-progress-description">
            <div className="settings-modal-mark" aria-hidden="true">
              <Bell />
            </div>
            <h2 id="notifications-in-progress-title">Notifications in progress</h2>
            <p id="notifications-in-progress-description">
              The notifications area isn’t available yet. You can continue using the rest of the application and return here later.
            </p>
            <div className="settings-modal-actions">
              <button className="action-button" type="button" onClick={() => setNotificationsOpen(false)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  )
}

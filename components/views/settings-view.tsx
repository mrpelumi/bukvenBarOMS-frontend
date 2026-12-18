'use client'

import { isAxiosError } from 'axios'
import { Ban, Check, Ellipsis, Plus, UserCheck, UserRound, Users, UserX } from 'lucide-react'
import { useRef, useState, type FormEvent } from 'react'
import { createPortal } from 'react-dom'
import { PageHeader } from '@/components/ui/page-header'
import { Panel } from '@/components/ui/panel'
import { StatCard } from '@/components/ui/stat-card'
import { StatusBadge } from '@/components/ui/status-badge'
import { useAdminUsersQuery, useCreateAdminUserMutation, useUpdateAdminUserMutation } from '@/lib/query/admin-users'
import { initialAdminUserPassword, type AdminUserResponse } from '@/lib/api/admin-users'

function apiErrorMessage(error: unknown, fallback: string) {
  if (isAxiosError<{ message?: string; detail?: string; title?: string } | string>(error)) {
    const data = error.response?.data
    if (typeof data === 'string' && data.trim()) return data
    if (data && typeof data === 'object') return data.message ?? data.detail ?? data.title ?? fallback
    if (error.response?.status) return `${fallback} (Server returned ${error.response.status})`
  }
  return error instanceof Error ? error.message : fallback
}

function formatCreatedAt(value?: string) {
  if (!value) return '—'
  const date = new Date(value)
  return Number.isNaN(date.getTime())
    ? '—'
    : new Intl.DateTimeFormat('en-NG', { day: 'numeric', month: 'short', year: 'numeric' }).format(date)
}

function UserRow({ user, pending, onToggle }: { user: AdminUserResponse; pending: boolean; onToggle: (user: AdminUserResponse, enabled: boolean) => void }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [menuPosition, setMenuPosition] = useState<{ top: number; right: number } | null>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)

  function toggleMenu() {
    if (menuOpen) {
      setMenuOpen(false)
      return
    }
    const rect = triggerRef.current?.getBoundingClientRect()
    if (!rect) return
    const menuHeight = user.enabled === undefined ? 86 : 46
    setMenuPosition({
      top: rect.bottom + menuHeight + 8 > window.innerHeight ? rect.top - menuHeight - 4 : rect.bottom + 4,
      right: window.innerWidth - rect.right,
    })
    setMenuOpen(true)
  }

  return (
    <tr>
      <td><span className="admin-user-email"><span className="admin-user-avatar"><UserRound /></span>{user.email || 'No email provided'}</span></td>
      <td>{formatCreatedAt(user.createdAt)}</td>
      <td><StatusBadge>{user.enabled === undefined ? 'Unknown' : user.enabled ? 'Active' : 'Disabled'}</StatusBadge></td>
      <td className="admin-user-actions">
        <div className="admin-user-menu-wrap">
          <button ref={triggerRef} className="admin-user-menu-trigger" type="button" aria-label={`Actions for ${user.email ?? 'user'}`} aria-haspopup="menu" aria-expanded={menuOpen} onClick={toggleMenu}>
            <Ellipsis />
          </button>
        </div>
      </td>
      {menuOpen && menuPosition && typeof document !== 'undefined' && createPortal(<>
        <button className="admin-user-menu-dismiss" type="button" aria-label="Close actions menu" onClick={() => setMenuOpen(false)} />
        <div className="admin-user-menu" role="menu" style={{ top: menuPosition.top, right: menuPosition.right }}>
          {user.enabled !== false && <button type="button" role="menuitem" disabled={pending} onClick={() => { setMenuOpen(false); onToggle(user, false) }}><Ban />Disable user</button>}
          {user.enabled !== true && <button type="button" role="menuitem" disabled={pending} onClick={() => { setMenuOpen(false); onToggle(user, true) }}><Check />Enable user</button>}
        </div>
      </>, document.body)}
    </tr>
  )
}

export function SettingsView() {
  const [feedback, setFeedback] = useState<{ tone: 'success' | 'failure'; message: string; password?: string } | null>(null)
  const [showCreateUser, setShowCreateUser] = useState(false)
  const [newUserEmail, setNewUserEmail] = useState('')
  const usersQuery = useAdminUsersQuery()
  const createUserMutation = useCreateAdminUserMutation()
  const updateUserMutation = useUpdateAdminUserMutation()
  const users = usersQuery.data ?? []
  const activeUsers = users.filter((user) => user.enabled === true).length
  const disabledUsers = users.filter((user) => user.enabled === false).length

  function toggleUser(user: AdminUserResponse, enabled: boolean) {
    setFeedback(null)
    updateUserMutation.mutate({ ownerId: user.ownerId, enabled }, {
      onSuccess: () => setFeedback({ tone: 'success', message: `${user.email ?? user.username} was ${enabled ? 'enabled' : 'disabled'}.` }),
      onError: (error) => setFeedback({ tone: 'failure', message: apiErrorMessage(error, `Could not ${enabled ? 'enable' : 'disable'} this user. Please try again.`) }),
    })
  }

  function createUser(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setFeedback(null)
    createUserMutation.mutate(newUserEmail.trim(), {
      onSuccess: (createdUser) => {
        setFeedback({
          tone: 'success',
          message: `${createdUser.email ?? createdUser.username} was created successfully.`,
          password: initialAdminUserPassword,
        })
        setNewUserEmail('')
        setShowCreateUser(false)
      },
      onError: (error) => setFeedback({ tone: 'failure', message: apiErrorMessage(error, 'The user could not be created. Please try again.') }),
    })
  }

  return (
    <>
      <PageHeader
        eyebrow="System"
        title="Settings"
        description="Review and manage user accounts created by your admin account."
        action={<button className="action-button" type="button" onClick={() => { setShowCreateUser((show) => !show); setFeedback(null) }}><Plus />{showCreateUser ? 'Cancel' : 'Create User'}</button>}
      />
      <div className="stats-grid admin-user-stats">
        <StatCard title="Total users" value={usersQuery.isLoading ? '—' : users.length.toLocaleString()} detail="Created by admin" tone="blue" icon={Users} />
        <StatCard title="Active users" value={usersQuery.isLoading || users.some((user) => user.enabled === undefined) ? '—' : activeUsers.toLocaleString()} detail="Can access the system" tone="green" icon={UserCheck} />
        <StatCard title="Disabled users" value={usersQuery.isLoading || users.some((user) => user.enabled === undefined) ? '—' : disabledUsers.toLocaleString()} detail="Access is currently disabled" tone="red" icon={UserX} />
      </div>
      {feedback && <div className={`category-feedback ${feedback.tone}`} role="status">{feedback.message}{feedback.password && <span className="admin-user-password">Temporary password: <code>{feedback.password}</code></span>}</div>}
      {showCreateUser && <Panel title="Create User" icon={Plus}>
        <form className="admin-user-create-form" onSubmit={createUser}>
          <label htmlFor="new-user-email">Email address</label>
          <div className="admin-user-create-controls">
            <input id="new-user-email" type="email" autoComplete="email" placeholder="name@example.com" value={newUserEmail} onChange={(event) => setNewUserEmail(event.target.value)} required />
            <button className="action-button" type="submit" disabled={createUserMutation.isPending || !newUserEmail.trim()}><Plus />{createUserMutation.isPending ? 'Creating…' : 'Create User'}</button>
          </div>
          <small>A temporary password is assigned and must be changed at first sign-in.</small>
        </form>
      </Panel>}
      <Panel title="Admin-created users" icon={Users} count={users.length} countLabel="total">
        <p className="admin-users-note">The list is scoped to users created by the signed-in admin. The backend identifies each Keycloak account by its ownerId; creation date and enabled status are not currently included in its response.</p>
        {usersQuery.isLoading && <div className="table-empty">Loading users…</div>}
        {usersQuery.isError && <div className="table-empty">Users could not be loaded. {apiErrorMessage(usersQuery.error, 'Please check the backend service and try again.')}</div>}
        {usersQuery.isSuccess && users.length === 0 && <div className="table-empty">No admin-created users found.</div>}
        {usersQuery.isSuccess && users.length > 0 && (
          <div className="table-wrap admin-users-table-wrap">
            <table className="data-table admin-users-table">
              <thead><tr><th>Email</th><th>Date created</th><th>Status</th><th><span className="sr-only">Actions</span></th></tr></thead>
              <tbody>{users.map((user) => <UserRow key={user.ownerId} user={user} pending={updateUserMutation.isPending} onToggle={toggleUser} />)}</tbody>
            </table>
          </div>
        )}
      </Panel>
    </>
  )
}

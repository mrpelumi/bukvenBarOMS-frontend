'use client'

import { useState } from 'react'
import { Bell, Building2, Check, ShieldCheck, UserRound } from 'lucide-react'
import { PageHeader } from '@/components/ui/page-header'
import { Panel } from '@/components/ui/panel'
import { ActionButton } from '@/components/ui/action-button'

export function SettingsView() {
  const [saved, setSaved] = useState(false)

  return (
    <>
      <PageHeader
        eyebrow="System"
        title="Settings"
        description="Manage the basic business, user, and notification preferences for the operations suite."
        action={<ActionButton onClick={() => setSaved(true)}><Check /> Save Changes</ActionButton>}
      />
      <div className="settings-layout">
        <Panel title="Business Profile" icon={Building2}>
          <div className="purchase-form-grid settings-form">
            <label>
              Business Name
              <input defaultValue="BUVEN Bar & Lounge" />
            </label>
            <label>
              Default Currency
              <select defaultValue="NGN">
                <option value="NGN">Nigerian Naira (NGN)</option>
                <option value="USD">US Dollar (USD)</option>
              </select>
            </label>
            <label>
              Primary Location
              <input defaultValue="Main Location" />
            </label>
            <label>
              Business Day Close
              <input type="time" defaultValue="03:00" />
            </label>
          </div>
        </Panel>
        <Panel title="Account Preferences" icon={UserRound}>
          <div className="purchase-form-grid settings-form">
            <label>
              Display Name
              <input defaultValue="Operations Manager" />
            </label>
            <label>
              Role
              <select defaultValue="Manager">
                <option>Manager</option>
                <option>Finance Officer</option>
                <option>Inventory Officer</option>
                <option>Cashier</option>
              </select>
            </label>
          </div>
        </Panel>
        <Panel title="Notifications" icon={Bell}>
          <div className="settings-list">
            <label className="settings-toggle">
              <span>
                Low stock alerts
                <small>Notify managers when stock reaches reorder level.</small>
              </span>
              <input className="switch-input" type="checkbox" defaultChecked />
              <i className="switch" />
            </label>
            <label className="settings-toggle">
              <span>
                Expense approvals
                <small>Notify approvers when new expense requests are created.</small>
              </span>
              <input className="switch-input" type="checkbox" defaultChecked />
              <i className="switch" />
            </label>
            <label className="settings-toggle">
              <span>
                Procurement updates
                <small>Notify inventory users when purchase orders are received.</small>
              </span>
              <input className="switch-input" type="checkbox" defaultChecked />
              <i className="switch" />
            </label>
          </div>
        </Panel>
        <Panel title="Security" icon={ShieldCheck}>
          <div className="settings-list">
            <div className="settings-note">
              <strong>Audit logging is enabled</strong>
              <span>Sales, procurement, expenses, inventory movements, and approvals are written to the audit trail.</span>
            </div>
            <div className="settings-note">
              <strong>Session timeout</strong>
              <span>Inactive users are signed out after 30 minutes.</span>
            </div>
          </div>
        </Panel>
      </div>
      {saved && (
        <div className="modal-backdrop" role="presentation">
          <div className="success-modal" role="dialog" aria-modal="true" aria-labelledby="settings-success-title">
            <div className="success-icon">✓</div>
            <h2 id="settings-success-title">Settings Saved</h2>
            <p>Your preferences have been updated.</p>
            <button className="action-button" onClick={() => setSaved(false)} type="button">Done</button>
          </div>
        </div>
      )}
    </>
  )
}

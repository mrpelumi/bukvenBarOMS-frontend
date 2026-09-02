'use client'

import { useState } from 'react'
import { Select } from '@base-ui/react/select'
import { Check, ChevronDown, Download, Search } from 'lucide-react'
import { PageHeader } from '@/components/ui/page-header'
import { Panel } from '@/components/ui/panel'
import { StatusBadge } from '@/components/ui/status-badge'
import { ActionButton } from '@/components/ui/action-button'
import { auditRecords } from '@/lib/data'

const moduleOptions = [
  { value: 'all', label: 'All Modules' },
  ...Array.from(new Set(auditRecords.map((record) => record.module))).map((module) => ({
    value: module,
    label: module,
  })),
]

export function AuditView() {
  const [query, setQuery] = useState('')
  const [moduleFilter, setModuleFilter] = useState('all')
  const filtered = auditRecords.filter((record) => {
    const matchesSearch = `${record.id} ${record.actor} ${record.action} ${record.module} ${record.reference}`.toLowerCase().includes(query.toLowerCase())
    const matchesModule = moduleFilter === 'all' || record.module === moduleFilter

    return matchesSearch && matchesModule
  })

  return (
    <>
      <PageHeader
        eyebrow="Accountability"
        title="Audit Trail"
        description="A chronological activity ledger for sales, procurement, inventory, expenses, approvals, and system events."
        action={<ActionButton><Download /> Export Audit</ActionButton>}
      />
      <Panel
        title="Application Activity Log"
        actions={
          <div className="table-filters">
            <label className="table-search">
              <Search />
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search activity..." />
            </label>
            <Select.Root value={moduleFilter} onValueChange={(nextValue) => nextValue && setModuleFilter(nextValue)} items={moduleOptions}>
              <Select.Trigger className="filter-select-trigger" aria-label="Filter audit module">
                <Select.Value />
                <Select.Icon>
                  <ChevronDown />
                </Select.Icon>
              </Select.Trigger>
              <Select.Portal>
                <Select.Positioner sideOffset={6} align="end">
                  <Select.Popup className="select-popup">
                    <Select.List>
                      {moduleOptions.map((option) => (
                        <Select.Item className="select-item" key={option.value} value={option.value}>
                          <Select.ItemText>{option.label}</Select.ItemText>
                          <Select.ItemIndicator className="select-item-indicator">
                            <Check />
                          </Select.ItemIndicator>
                        </Select.Item>
                      ))}
                    </Select.List>
                  </Select.Popup>
                </Select.Positioner>
              </Select.Portal>
            </Select.Root>
          </div>
        }
      >
        <div className="table-head audit-head">
          <span>AUDIT ID</span>
          <span>ACTOR</span>
          <span>ACTION</span>
          <span>MODULE</span>
          <span>REFERENCE</span>
          <span>TIME</span>
          <span>STATUS</span>
        </div>
        {filtered.map((record) => (
          <div className="audit-row" key={record.id}>
            <span className="amber-text">{record.id}</span>
            <strong>{record.actor}</strong>
            <span>{record.action}</span>
            <span>{record.module}</span>
            <span>{record.reference}</span>
            <span>{record.time}</span>
            <StatusBadge>{record.status}</StatusBadge>
          </div>
        ))}
        <div className="table-footer">
          Showing {filtered.length ? 1 : 0}-{filtered.length} of {auditRecords.length} audit events
          <span><button disabled>Prev</button><button>Next</button></span>
        </div>
      </Panel>
    </>
  )
}

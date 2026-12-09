'use client'

import React, { useMemo, useState, useTransition } from 'react'
import { setPartnerStatus } from '@/partners/adminActions'
import PartnerEditPanel, { type GroupOption } from '@/components/admin/shared/PartnerEditPanel'

export type PartnerRow = {
  id: string
  name: string
  email: string
  status?: string
  orgName?: string | null
}

const th: React.CSSProperties = {
  textAlign: 'left',
  padding: '0.5rem 0.6rem',
  borderBottom: '1px solid var(--theme-elevation-150)',
  fontSize: '0.78rem',
  textTransform: 'uppercase',
  letterSpacing: '0.03em',
  color: 'var(--theme-elevation-500)',
}
const td: React.CSSProperties = {
  padding: '0.5rem 0.6rem',
  borderBottom: '1px solid var(--theme-elevation-100)',
  fontSize: '0.9rem',
  verticalAlign: 'middle',
}
const inputStyle: React.CSSProperties = {
  padding: '0.45rem 0.65rem',
  borderRadius: '4px',
  border: '1px solid var(--theme-elevation-200)',
  background: 'var(--theme-input-bg, var(--theme-elevation-0))',
  color: 'var(--theme-elevation-800)',
  fontSize: '0.9rem',
  marginBottom: '1rem',
  width: '100%',
  maxWidth: '22rem',
}

function StatusBadge({ status }: { status?: string }) {
  const map: Record<string, { bg: string; fg: string; text: string }> = {
    approved: { bg: 'var(--theme-success-100)', fg: 'var(--theme-success-600)', text: 'Active' },
    pending: { bg: 'var(--theme-warning-100)', fg: 'var(--theme-warning-600)', text: 'Pending' },
    suspended: { bg: 'var(--theme-error-100)', fg: 'var(--theme-error-600)', text: 'Disabled' },
  }
  const s = map[status || ''] || { bg: 'var(--theme-elevation-100)', fg: 'var(--theme-elevation-600)', text: status || '—' }
  return (
    <span style={{ background: s.bg, color: s.fg, padding: '0.15rem 0.5rem', borderRadius: '999px', fontSize: '0.75rem', fontWeight: 600 }}>
      {s.text}
    </span>
  )
}

export default function PartnersTable({ rows: initial, groups }: { rows: PartnerRow[]; groups: GroupOption[] }) {
  const [rows, setRows] = useState<PartnerRow[]>(initial)
  const [busyId, setBusyId] = useState<string | null>(null)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [query, setQuery] = useState('')
  const [, startTransition] = useTransition()

  const groupName = useMemo(() => {
    const m = new Map<string, string>()
    for (const g of groups) m.set(g.id, g.name)
    return m
  }, [groups])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return rows
    return rows.filter(
      (r) =>
        r.name.toLowerCase().includes(q) ||
        r.email.toLowerCase().includes(q) ||
        (r.orgName || '').toLowerCase().includes(q),
    )
  }, [rows, query])

  const setStatus = (id: string, enable: boolean) => {
    setError(null)
    setBusyId(id)
    startTransition(async () => {
      const res = await setPartnerStatus(id, enable ? 'approved' : 'suspended')
      setBusyId(null)
      if (!res.ok) {
        setError(res.error)
        return
      }
      setRows((prev) => prev.map((r) => (r.id === id ? { ...r, status: enable ? 'approved' : 'suspended' } : r)))
    })
  }

  // Patch a row after an edit saves; org link may have changed, so re-derive org name.
  const onSaved = (res: { id: string; name: string; status: string; groupId?: string | null }) => {
    setRows((prev) =>
      prev.map((r) =>
        r.id === res.id
          ? {
              ...r,
              name: res.name,
              status: res.status,
              orgName: res.groupId !== undefined ? (res.groupId ? groupName.get(res.groupId) ?? null : null) : r.orgName,
            }
          : r,
      ),
    )
  }

  if (!rows.length) {
    return <p style={{ color: 'var(--theme-elevation-500)' }}>No individual partners yet.</p>
  }

  return (
    <div style={{ marginTop: '1.75rem' }}>
      <input
        style={inputStyle}
        placeholder="Search by name, email or organization…"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      {error ? <p style={{ color: 'var(--theme-error-500)' }}>{error}</p> : null}
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr>
            <th style={th}>Partner</th>
            <th style={th}>Email</th>
            <th style={th}>Organization</th>
            <th style={th}>Status</th>
            <th style={{ ...th, textAlign: 'right' }}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {filtered.map((p) => {
            const disabled = p.status === 'suspended'
            return (
              <tr key={p.id}>
                <td style={{ ...td, fontWeight: 600 }}>{p.name}</td>
                <td style={td}>{p.email}</td>
                <td style={td}>{p.orgName || <span style={{ color: 'var(--theme-elevation-400)' }}>—</span>}</td>
                <td style={td}>
                  <StatusBadge status={p.status} />
                </td>
                <td style={{ ...td, textAlign: 'right', whiteSpace: 'nowrap' }}>
                  <button
                    className="btn btn--size-small btn--style-secondary"
                    onClick={() => setStatus(p.id, disabled)}
                    disabled={busyId === p.id}
                    style={{ marginRight: '0.4rem' }}
                  >
                    {busyId === p.id ? '…' : disabled ? 'Enable' : 'Disable'}
                  </button>
                  <button className="btn btn--size-small btn--style-primary" onClick={() => setEditingId(p.id)}>
                    Edit
                  </button>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>

      {editingId ? (
        <PartnerEditPanel
          partnerId={editingId}
          groups={groups}
          onClose={() => setEditingId(null)}
          onSaved={onSaved}
        />
      ) : null}
    </div>
  )
}

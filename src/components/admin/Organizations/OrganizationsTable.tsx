'use client'

import React, { useState, useTransition } from 'react'
import { setPartnerStatus } from '@/partners/adminActions'
import { listCoachesForGroup, type CoachListRow } from '@/partners/importActions'
import PartnerEditPanel, { type GroupOption } from '@/components/admin/shared/PartnerEditPanel'
import AddOrganizationPanel, { type NewOrg } from './AddOrganizationPanel'
import AddCoachPanel, { type NewCoach } from './AddCoachPanel'

export type OrgRow = {
  id: string
  name: string
  email: string
  status?: string
  coachCount: number
  createdAt?: string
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

export default function OrganizationsTable({ rows: initial }: { rows: OrgRow[] }) {
  const [rows, setRows] = useState<OrgRow[]>(initial)
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [coachesByOrg, setCoachesByOrg] = useState<Record<string, CoachListRow[]>>({})
  const [loadingCoaches, setLoadingCoaches] = useState<string | null>(null)
  const [busyId, setBusyId] = useState<string | null>(null)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [addOrgOpen, setAddOrgOpen] = useState(false)
  const [addCoachOpen, setAddCoachOpen] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [, startTransition] = useTransition()

  const groupOptions: GroupOption[] = rows.map((r) => ({ id: r.id, name: r.name, email: r.email }))

  const onOrgCreated = (o: NewOrg) => setRows((prev) => [o, ...prev])

  const onCoachCreated = (c: NewCoach) => {
    setRows((prev) => prev.map((r) => (r.id === c.groupId ? { ...r, coachCount: r.coachCount + 1 } : r)))
    setCoachesByOrg((prev) =>
      prev[c.groupId]
        ? { ...prev, [c.groupId]: [...prev[c.groupId], { id: c.id, name: c.name, email: c.email, status: c.status }] }
        : prev,
    )
  }

  // Patch the row (org or coach) after an edit saves.
  const onSaved = (res: { id: string; name: string; status: string }) => {
    setRows((prev) => prev.map((r) => (r.id === res.id ? { ...r, name: res.name, status: res.status } : r)))
    setCoachesByOrg((prev) => {
      const next: Record<string, CoachListRow[]> = {}
      for (const gid of Object.keys(prev)) {
        next[gid] = prev[gid].map((c) => (c.id === res.id ? { ...c, name: res.name, status: res.status } : c))
      }
      return next
    })
  }

  const toggleExpand = async (orgId: string) => {
    setError(null)
    if (expandedId === orgId) {
      setExpandedId(null)
      return
    }
    setExpandedId(orgId)
    if (!coachesByOrg[orgId]) {
      setLoadingCoaches(orgId)
      const res = await listCoachesForGroup(orgId)
      setLoadingCoaches(null)
      if (res.ok) setCoachesByOrg((prev) => ({ ...prev, [orgId]: res.coaches }))
      else setError(res.error)
    }
  }

  const setOrgStatus = (id: string, enable: boolean) => {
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

  const setCoachStatus = (orgId: string, coachId: string, enable: boolean) => {
    setError(null)
    setBusyId(coachId)
    startTransition(async () => {
      const res = await setPartnerStatus(coachId, enable ? 'approved' : 'suspended')
      setBusyId(null)
      if (!res.ok) {
        setError(res.error)
        return
      }
      setCoachesByOrg((prev) => ({
        ...prev,
        [orgId]: (prev[orgId] || []).map((c) => (c.id === coachId ? { ...c, status: enable ? 'approved' : 'suspended' } : c)),
      }))
    })
  }

  return (
    <div style={{ marginTop: '1.75rem' }}>
      {error ? <p style={{ color: 'var(--theme-error-500)' }}>{error}</p> : null}

      <div style={{ display: 'flex', gap: '0.6rem', marginBottom: '1.25rem' }}>
        <button className="btn btn--style-primary btn--size-small" onClick={() => setAddOrgOpen(true)} style={{ margin: 0 }}>
          + Add organization
        </button>
        <button className="btn btn--style-secondary btn--size-small" onClick={() => setAddCoachOpen(true)} style={{ margin: 0 }}>
          + Add a coach
        </button>
      </div>

      {rows.length === 0 ? (
        <p style={{ color: 'var(--theme-elevation-500)' }}>No organizations yet. Use “+ Add organization”.</p>
      ) : (
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr>
            <th style={th}>Organisation</th>
            <th style={th}>Contact email</th>
            <th style={th}>Coaches</th>
            <th style={th}>Status</th>
            <th style={{ ...th, textAlign: 'right' }}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((org) => {
            const disabled = org.status === 'suspended'
            const coaches = coachesByOrg[org.id]
            return (
              <React.Fragment key={org.id}>
                <tr>
                  <td style={td}>
                    <button
                      onClick={() => toggleExpand(org.id)}
                      style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', color: 'var(--theme-text)', font: 'inherit', fontWeight: 600 }}
                    >
                      {expandedId === org.id ? '▾' : '▸'} {org.name}
                    </button>
                  </td>
                  <td style={td}>{org.email}</td>
                  <td style={td}>{org.coachCount}</td>
                  <td style={td}>
                    <StatusBadge status={org.status} />
                  </td>
                  <td style={{ ...td, textAlign: 'right', whiteSpace: 'nowrap' }}>
                    <button
                      className={`btn btn--size-small ${disabled ? 'btn--style-secondary' : 'btn--style-secondary'}`}
                      onClick={() => setOrgStatus(org.id, disabled)}
                      disabled={busyId === org.id}
                      style={{ marginRight: '0.4rem' }}
                    >
                      {busyId === org.id ? '…' : disabled ? 'Enable' : 'Disable'}
                    </button>
                    <button className="btn btn--size-small btn--style-primary" onClick={() => setEditingId(org.id)}>
                      Edit
                    </button>
                  </td>
                </tr>
                {expandedId === org.id ? (
                  <tr>
                    <td style={{ ...td, background: 'var(--theme-elevation-50)' }} colSpan={5}>
                      {loadingCoaches === org.id ? (
                        <p style={{ margin: 0, color: 'var(--theme-elevation-500)' }}>Loading coaches…</p>
                      ) : coaches && coaches.length ? (
                        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                          <thead>
                            <tr>
                              <th style={th}>Coach</th>
                              <th style={th}>Email</th>
                              <th style={th}>Status</th>
                              <th style={{ ...th, textAlign: 'right' }}>Actions</th>
                            </tr>
                          </thead>
                          <tbody>
                            {coaches.map((c) => {
                              const cDisabled = c.status === 'suspended'
                              return (
                                <tr key={c.id}>
                                  <td style={td}>{c.name}</td>
                                  <td style={td}>{c.email}</td>
                                  <td style={td}>
                                    <StatusBadge status={c.status} />
                                  </td>
                                  <td style={{ ...td, textAlign: 'right', whiteSpace: 'nowrap' }}>
                                    <button
                                      className="btn btn--size-small btn--style-secondary"
                                      onClick={() => setCoachStatus(org.id, c.id, cDisabled)}
                                      disabled={busyId === c.id}
                                      style={{ marginRight: '0.4rem' }}
                                    >
                                      {busyId === c.id ? '…' : cDisabled ? 'Enable' : 'Disable'}
                                    </button>
                                    <button className="btn btn--size-small btn--style-primary" onClick={() => setEditingId(c.id)}>
                                      Edit
                                    </button>
                                  </td>
                                </tr>
                              )
                            })}
                          </tbody>
                        </table>
                      ) : (
                        <p style={{ margin: 0, color: 'var(--theme-elevation-500)' }}>No coaches linked to this organization yet.</p>
                      )}
                    </td>
                  </tr>
                ) : null}
              </React.Fragment>
            )
          })}
        </tbody>
        </table>
      )}

      {editingId ? (
        <PartnerEditPanel
          partnerId={editingId}
          groups={groupOptions}
          onClose={() => setEditingId(null)}
          onSaved={onSaved}
        />
      ) : null}

      {addOrgOpen ? <AddOrganizationPanel onClose={() => setAddOrgOpen(false)} onCreated={onOrgCreated} /> : null}

      {addCoachOpen ? (
        <AddCoachPanel groups={groupOptions} onClose={() => setAddCoachOpen(false)} onCreated={onCoachCreated} />
      ) : null}
    </div>
  )
}

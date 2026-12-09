'use client'

import React, { useState, useTransition } from 'react'
import { createPartner } from '@/partners/importActions'
import type { GroupOption } from '@/components/admin/shared/PartnerEditPanel'

export type NewCoach = { groupId: string; id: string; name: string; email: string; status: string }

const overlay: React.CSSProperties = {
  position: 'fixed',
  inset: 0,
  background: 'rgba(0,0,0,0.45)',
  display: 'flex',
  alignItems: 'flex-start',
  justifyContent: 'center',
  padding: '4rem 1rem',
  zIndex: 100,
  overflowY: 'auto',
}
const panel: React.CSSProperties = {
  background: 'var(--theme-elevation-0)',
  borderRadius: '8px',
  padding: '1.75rem',
  width: '100%',
  maxWidth: '40rem',
  boxShadow: '0 10px 40px rgba(0,0,0,0.3)',
}
const labelStyle: React.CSSProperties = { display: 'block', fontSize: '0.9rem', marginBottom: '0.3rem', color: 'var(--theme-elevation-600)' }
const inputStyle: React.CSSProperties = {
  width: '100%',
  padding: '0.55rem 0.7rem',
  borderRadius: '4px',
  border: '1px solid var(--theme-elevation-200)',
  background: 'var(--theme-input-bg, var(--theme-elevation-0))',
  color: 'var(--theme-elevation-800)',
  fontSize: '0.95rem',
}
const grid2: React.CSSProperties = { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }

export default function AddCoachPanel({
  groups,
  defaultGroupId,
  onClose,
  onCreated,
}: {
  groups: GroupOption[]
  defaultGroupId?: string
  onClose: () => void
  onCreated: (c: NewCoach) => void
}) {
  const [f, setF] = useState({ groupId: defaultGroupId || groups[0]?.id || '', firstName: '', lastName: '', email: '', phone: '', country: '' })
  const [error, setError] = useState<string | null>(null)
  const [saving, start] = useTransition()

  const set = (k: keyof typeof f) => (v: string) => setF((p) => ({ ...p, [k]: v }))

  const save = () => {
    setError(null)
    if (!f.groupId) {
      setError('Pick an organization.')
      return
    }
    start(async () => {
      const res = await createPartner({
        firstName: f.firstName,
        lastName: f.lastName,
        email: f.email,
        phone: f.phone,
        country: f.country,
        groupId: f.groupId,
      })
      if (!res.ok) {
        setError(res.error)
        return
      }
      onCreated({ groupId: f.groupId, id: res.id, name: [f.firstName, f.lastName].filter(Boolean).join(' ') || res.email, email: res.email, status: 'approved' })
      onClose()
    })
  }

  const Field = ({ label, k, type = 'text' }: { label: string; k: keyof typeof f; type?: string }) => (
    <div>
      <label style={labelStyle}>{label}</label>
      <input style={inputStyle} type={type} value={f[k]} onChange={(e) => set(k)(e.target.value)} />
    </div>
  )

  return (
    <div style={overlay} onClick={onClose}>
      <div style={panel} onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <h2 style={{ margin: 0 }}>Add a coach</h2>
          <button onClick={onClose} style={{ background: 'none', border: 'none', fontSize: '1.4rem', cursor: 'pointer', color: 'var(--theme-elevation-600)' }} aria-label="Close">
            ×
          </button>
        </div>
        <p style={{ marginTop: 0, marginBottom: '1.1rem', color: 'var(--theme-elevation-500)', fontSize: '0.9rem', maxWidth: '38rem' }}>
          Creates an individual partner linked to the chosen organization and emails them an activation link.
        </p>

        <div style={{ marginBottom: '1rem' }}>
          <label style={labelStyle}>Organization</label>
          <select style={inputStyle} value={f.groupId} onChange={(e) => set('groupId')(e.target.value)}>
            {groups.length === 0 ? <option value="">No organizations yet</option> : null}
            {groups.map((g) => (
              <option key={g.id} value={g.id}>
                {g.name}
              </option>
            ))}
          </select>
        </div>
        <div style={grid2}>
          <Field label="First name" k="firstName" />
          <Field label="Last name" k="lastName" />
          <Field label="Email" k="email" type="email" />
          <Field label="Phone" k="phone" />
          <Field label="Country" k="country" />
        </div>

        {error ? <p style={{ color: 'var(--theme-error-500)' }}>{error}</p> : null}
        <div style={{ display: 'flex', gap: '0.6rem', marginTop: '0.5rem' }}>
          <button className="btn btn--style-primary btn--size-medium" onClick={save} disabled={saving || groups.length === 0} style={{ cursor: saving ? 'wait' : 'pointer' }}>
            {saving ? 'Creating…' : 'Add coach'}
          </button>
          <button className="btn btn--style-secondary btn--size-medium" onClick={onClose} disabled={saving}>
            Cancel
          </button>
        </div>
      </div>
    </div>
  )
}

'use client'

import React, { useState, useTransition } from 'react'
import { createOrganization } from '@/partners/importActions'

export type NewOrg = { id: string; name: string; email: string; status: string; coachCount: number }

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

export default function AddOrganizationPanel({
  onClose,
  onCreated,
}: {
  onClose: () => void
  onCreated: (o: NewOrg) => void
}) {
  const [f, setF] = useState({ organisationName: '', firstName: '', lastName: '', email: '', phone: '', address: '', city: '', country: '' })
  const [error, setError] = useState<string | null>(null)
  const [saving, start] = useTransition()

  const set = (k: keyof typeof f) => (v: string) => setF((p) => ({ ...p, [k]: v }))

  const save = () => {
    setError(null)
    start(async () => {
      const res = await createOrganization(f)
      if (!res.ok) {
        setError(res.error)
        return
      }
      if (res.existed) {
        setError('An organization with that email already exists.')
        return
      }
      onCreated({ id: res.id, name: f.organisationName.trim(), email: f.email.trim().toLowerCase(), status: 'approved', coachCount: 0 })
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
          <h2 style={{ margin: 0 }}>Add organization</h2>
          <button onClick={onClose} style={{ background: 'none', border: 'none', fontSize: '1.4rem', cursor: 'pointer', color: 'var(--theme-elevation-600)' }} aria-label="Close">
            ×
          </button>
        </div>
        <p style={{ marginTop: 0, marginBottom: '1.1rem', color: 'var(--theme-elevation-500)', fontSize: '0.9rem', maxWidth: '38rem' }}>
          Creates the organization (group) account and emails its contact an activation link to set a password.
        </p>

        <div style={{ marginBottom: '1rem' }}>
          <label style={labelStyle}>Organisation name</label>
          <input style={inputStyle} value={f.organisationName} onChange={(e) => set('organisationName')(e.target.value)} />
        </div>
        <div style={grid2}>
          <Field label="Contact first name" k="firstName" />
          <Field label="Contact last name" k="lastName" />
          <Field label="Contact email" k="email" type="email" />
          <Field label="Phone" k="phone" />
          <Field label="Address" k="address" />
          <Field label="City" k="city" />
          <Field label="Country" k="country" />
        </div>

        {error ? <p style={{ color: 'var(--theme-error-500)' }}>{error}</p> : null}
        <div style={{ display: 'flex', gap: '0.6rem', marginTop: '0.5rem' }}>
          <button className="btn btn--style-primary btn--size-medium" onClick={save} disabled={saving} style={{ cursor: saving ? 'wait' : 'pointer' }}>
            {saving ? 'Creating…' : 'Create organization'}
          </button>
          <button className="btn btn--style-secondary btn--size-medium" onClick={onClose} disabled={saving}>
            Cancel
          </button>
        </div>
      </div>
    </div>
  )
}

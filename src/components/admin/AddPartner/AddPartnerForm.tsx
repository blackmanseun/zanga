'use client'

import React, { useState, useTransition } from 'react'
import { createPartner } from '@/partners/importActions'

export type GroupOption = { id: string; name: string; email: string }

const cardStyle: React.CSSProperties = {
  border: '1px solid var(--theme-elevation-150)',
  borderRadius: 'var(--style-radius-m, 6px)',
  padding: '1.5rem',
  marginBottom: '2rem',
  background: 'var(--theme-elevation-0)',
  maxWidth: '48rem',
}
const labelStyle: React.CSSProperties = {
  display: 'block',
  fontSize: '0.8rem',
  marginBottom: '0.25rem',
  color: 'var(--theme-elevation-600)',
}
const inputStyle: React.CSSProperties = {
  width: '100%',
  padding: '0.5rem 0.65rem',
  borderRadius: '4px',
  border: '1px solid var(--theme-elevation-200)',
  background: 'var(--theme-input-bg, var(--theme-elevation-0))',
  color: 'var(--theme-elevation-800)',
  fontSize: '0.9rem',
}
const grid2: React.CSSProperties = { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }

function Field({
  label,
  value,
  onChange,
  type = 'text',
  required,
}: {
  label: string
  value: string
  onChange: (v: string) => void
  type?: string
  required?: boolean
}) {
  return (
    <div>
      <label style={labelStyle}>
        {label}
        {required ? ' *' : ''}
      </label>
      <input style={inputStyle} type={type} value={value} onChange={(e) => onChange(e.target.value)} />
    </div>
  )
}

const empty = { firstName: '', lastName: '', email: '', phone: '', address: '', city: '', country: '', groupId: '' }

export default function AddPartnerForm({ groups }: { groups: GroupOption[] }) {
  const [form, setForm] = useState({ ...empty })
  const [pending, start] = useTransition()
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null)

  const set = (k: keyof typeof form) => (v: string) => setForm((p) => ({ ...p, [k]: v }))

  const submit = () => {
    setMsg(null)
    start(async () => {
      const res = await createPartner({
        firstName: form.firstName,
        lastName: form.lastName,
        email: form.email,
        phone: form.phone,
        address: form.address,
        city: form.city,
        country: form.country,
        groupId: form.groupId || undefined,
      })
      if (!res.ok) {
        setMsg({ ok: false, text: res.error })
        return
      }
      setMsg({ ok: true, text: `Created ${res.email} and emailed an activation link.` })
      setForm({ ...empty })
    })
  }

  return (
    <div style={cardStyle}>
      <div style={grid2}>
        <Field label="First name" value={form.firstName} onChange={set('firstName')} required />
        <Field label="Last name" value={form.lastName} onChange={set('lastName')} required />
        <Field label="Email" value={form.email} onChange={set('email')} type="email" required />
        <Field label="Phone" value={form.phone} onChange={set('phone')} />
        <Field label="Address" value={form.address} onChange={set('address')} />
        <Field label="City" value={form.city} onChange={set('city')} />
        <Field label="Country" value={form.country} onChange={set('country')} />
        <div>
          <label style={labelStyle}>Organization (optional)</label>
          <select style={inputStyle} value={form.groupId} onChange={(e) => set('groupId')(e.target.value)}>
            <option value="">— None —</option>
            {groups.map((g) => (
              <option key={g.id} value={g.id}>
                {g.name} ({g.email})
              </option>
            ))}
          </select>
        </div>
      </div>
      <button
        className="btn btn--style-primary btn--size-medium"
        onClick={submit}
        disabled={pending}
        style={{ cursor: pending ? 'wait' : 'pointer' }}
      >
        {pending ? 'Creating…' : 'Create partner'}
      </button>
      {msg ? (
        <p style={{ marginTop: '0.75rem', color: msg.ok ? 'var(--theme-success-500)' : 'var(--theme-error-500)' }}>
          {msg.text}
        </p>
      ) : null}
    </div>
  )
}

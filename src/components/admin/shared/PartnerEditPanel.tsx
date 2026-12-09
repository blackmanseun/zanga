'use client'

import React, { useEffect, useState, useTransition } from 'react'
import {
  getPartner,
  updatePartner,
  type PartnerFull,
  type UpdatePartnerInput,
} from '@/partners/importActions'

export type GroupOption = { id: string; name: string; email: string }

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
const labelStyle: React.CSSProperties = {
  display: 'block',
  fontSize: '0.95rem',
  marginBottom: '0.3rem',
  color: 'var(--theme-elevation-600)',
}
const inputStyle: React.CSSProperties = {
  width: '100%',
  padding: '0.6rem 0.7rem',
  borderRadius: '4px',
  border: '1px solid var(--theme-elevation-200)',
  background: 'var(--theme-input-bg, var(--theme-elevation-0))',
  color: 'var(--theme-elevation-800)',
  fontSize: '1rem',
}
const grid2: React.CSSProperties = { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }

function Field({
  label,
  value,
  onChange,
  type = 'text',
  disabled,
}: {
  label: string
  value: string
  onChange?: (v: string) => void
  type?: string
  disabled?: boolean
}) {
  return (
    <div>
      <label style={labelStyle}>{label}</label>
      <input
        style={{ ...inputStyle, ...(disabled ? { opacity: 0.6, cursor: 'not-allowed' } : {}) }}
        type={type}
        value={value}
        disabled={disabled}
        onChange={(e) => onChange?.(e.target.value)}
      />
    </div>
  )
}

export default function PartnerEditPanel({
  partnerId,
  groups = [],
  onClose,
  onSaved,
}: {
  partnerId: string
  groups?: GroupOption[]
  onClose: () => void
  onSaved: (res: { id: string; name: string; status: string; groupId?: string | null }) => void
}) {
  const [partner, setPartner] = useState<PartnerFull | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [form, setForm] = useState<UpdatePartnerInput>({})
  const [saveError, setSaveError] = useState<string | null>(null)
  const [saving, startSave] = useTransition()

  useEffect(() => {
    let active = true
    getPartner(partnerId).then((res) => {
      if (!active) return
      if (res.ok) {
        setPartner(res.partner)
        setForm({
          firstName: res.partner.firstName,
          lastName: res.partner.lastName,
          phone: res.partner.phone,
          address: res.partner.address,
          city: res.partner.city,
          country: res.partner.country,
          organisationName: res.partner.organisationName,
          groupId: res.partner.groupId ?? '',
          status: (res.partner.status as UpdatePartnerInput['status']) || 'pending',
        })
      } else setLoadError(res.error)
    })
    return () => {
      active = false
    }
  }, [partnerId])

  const set = (k: keyof UpdatePartnerInput) => (v: string) => setForm((p) => ({ ...p, [k]: v }))

  const save = () => {
    setSaveError(null)
    startSave(async () => {
      const res = await updatePartner(partnerId, form)
      if (!res.ok) {
        setSaveError(res.error)
        return
      }
      onSaved({
        id: partnerId,
        name: res.name,
        status: res.status,
        groupId: isGroup ? undefined : form.groupId ? form.groupId : null,
      })
      onClose()
    })
  }

  const isGroup = partner?.accountType === 'group'

  return (
    <div style={overlay} onClick={onClose}>
      <div style={panel} onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <h2 style={{ margin: 0 }}>{isGroup ? 'Edit organization' : 'Edit partner'}</h2>
          <button onClick={onClose} style={{ background: 'none', border: 'none', fontSize: '1.4rem', cursor: 'pointer', color: 'var(--theme-elevation-600)' }} aria-label="Close">
            ×
          </button>
        </div>

        {loadError ? (
          <p style={{ color: 'var(--theme-error-500)' }}>{loadError}</p>
        ) : !partner ? (
          <p style={{ color: 'var(--theme-elevation-500)' }}>Loading…</p>
        ) : (
          <>
            {isGroup ? (
              <div style={{ marginBottom: '1rem' }}>
                <label style={labelStyle}>Organisation name</label>
                <input style={inputStyle} value={form.organisationName ?? ''} onChange={(e) => set('organisationName')(e.target.value)} />
              </div>
            ) : null}

            <div style={grid2}>
              <Field label={isGroup ? 'Contact first name' : 'First name'} value={form.firstName ?? ''} onChange={set('firstName')} />
              <Field label={isGroup ? 'Contact last name' : 'Last name'} value={form.lastName ?? ''} onChange={set('lastName')} />
              <Field label="Email (login — not editable here)" value={partner.email} disabled />
              <Field label="Phone" value={form.phone ?? ''} onChange={set('phone')} />
              <Field label="Address" value={form.address ?? ''} onChange={set('address')} />
              <Field label="City" value={form.city ?? ''} onChange={set('city')} />
              <Field label="Country" value={form.country ?? ''} onChange={set('country')} />

              {!isGroup ? (
                <div>
                  <label style={labelStyle}>Organization</label>
                  <select style={inputStyle} value={form.groupId ?? ''} onChange={(e) => set('groupId')(e.target.value)}>
                    <option value="">— None —</option>
                    {groups.map((g) => (
                      <option key={g.id} value={g.id}>
                        {g.name}
                      </option>
                    ))}
                  </select>
                </div>
              ) : null}

              <div>
                <label style={labelStyle}>Status</label>
                <select style={inputStyle} value={form.status ?? 'pending'} onChange={(e) => set('status')(e.target.value)}>
                  <option value="approved">Active (approved)</option>
                  <option value="pending">Pending</option>
                  <option value="suspended">Disabled (suspended)</option>
                </select>
              </div>
            </div>

            {saveError ? <p style={{ color: 'var(--theme-error-500)' }}>{saveError}</p> : null}

            <div style={{ display: 'flex', gap: '0.6rem', marginTop: '0.5rem' }}>
              <button className="btn btn--style-primary btn--size-medium" onClick={save} disabled={saving} style={{ cursor: saving ? 'wait' : 'pointer' }}>
                {saving ? 'Saving…' : 'Save changes'}
              </button>
              <button className="btn btn--style-secondary btn--size-medium" onClick={onClose} disabled={saving}>
                Cancel
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

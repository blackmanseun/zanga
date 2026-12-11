'use client'

import React, { useState } from 'react'
import { PhoneInput } from 'react-international-phone'
import 'react-international-phone/style.css'
import { updatePartnerProfile } from '@/partners/actions'

export type PartnerProfile = {
  firstName: string
  lastName: string
  email: string
  phone: string
  address: string
  city: string
  country: string
}

type FieldKey = keyof Omit<PartnerProfile, 'email'>

const FIELDS: { key: FieldKey; label: string; autoComplete?: string; type?: string }[] = [
  { key: 'firstName', label: 'First name', autoComplete: 'given-name' },
  { key: 'lastName', label: 'Last name', autoComplete: 'family-name' },
  { key: 'phone', label: 'Phone', autoComplete: 'tel', type: 'tel' },
  { key: 'address', label: 'Address', autoComplete: 'street-address' },
  { key: 'city', label: 'City', autoComplete: 'address-level2' },
  { key: 'country', label: 'Country', autoComplete: 'country-name' },
]

export default function PartnerProfileForm({ initial }: { initial: PartnerProfile }) {
  const [values, setValues] = useState<PartnerProfile>(initial)
  const [draft, setDraft] = useState<PartnerProfile>(initial)
  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null)

  function startEdit() {
    setDraft(values)
    setMessage(null)
    setEditing(true)
  }

  function cancel() {
    setDraft(values)
    setEditing(false)
    setMessage(null)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!draft.firstName.trim() || !draft.lastName.trim()) {
      setMessage({ ok: false, text: 'First and last name are required.' })
      return
    }
    setSaving(true)
    setMessage(null)
    try {
      const fd = new FormData()
      fd.set('firstName', draft.firstName)
      fd.set('lastName', draft.lastName)
      fd.set('phone', draft.phone)
      fd.set('address', draft.address)
      fd.set('city', draft.city)
      fd.set('country', draft.country)
      const result = await updatePartnerProfile(fd)
      if (result.ok) {
        setValues(draft)
        setEditing(false)
        setMessage({ ok: true, text: result.message ?? 'Your details have been updated.' })
      } else {
        setMessage({ ok: false, text: result.error })
      }
    } catch {
      setMessage({ ok: false, text: 'Something went wrong. Please try again.' })
    } finally {
      setSaving(false)
    }
  }

  const displayName = [values.firstName, values.lastName].filter(Boolean).join(' ')

  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-6 sm:p-8">
      <div className="mb-5 flex items-center justify-between">
        <h2 className="font-MonaSans text-lg font-semibold text-gray-800">Your details</h2>
        {!editing && (
          <button
            type="button"
            onClick={startEdit}
            className="font-Montserrat text-sm font-semibold text-terracotta hover:underline"
          >
            Edit
          </button>
        )}
      </div>

      {message && (
        <p
          className={`mb-5 rounded-lg px-3 py-2 font-Montserrat text-sm ${
            message.ok ? 'bg-olive/10 text-olive-dark' : 'bg-terracotta/10 text-terracotta'
          }`}
        >
          {message.text}
        </p>
      )}

      {!editing ? (
        <dl className="space-y-4">
          <Row label="Name" value={displayName} />
          <Row label="Email" value={values.email} />
          <Row label="Phone" value={values.phone} />
          <Row label="Address" value={values.address} />
          <Row label="City" value={values.city} />
          <Row label="Country" value={values.country} />
        </dl>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {FIELDS.map((f) => (
              <div key={f.key} className={f.key === 'address' ? 'sm:col-span-2' : ''}>
                <label
                  htmlFor={`profile-${f.key}`}
                  className="mb-1.5 block font-Montserrat text-sm font-semibold text-gray-600"
                >
                  {f.label}
                  {(f.key === 'firstName' || f.key === 'lastName') && (
                    <span className="text-terracotta"> *</span>
                  )}
                </label>
                {f.key === 'phone' ? (
                  <PhoneInput
                    defaultCountry="zm"
                    value={draft.phone}
                    onChange={(value) => setDraft((d) => ({ ...d, phone: value }))}
                    inputProps={{ id: 'profile-phone' }}
                    className="zanga-phone-input"
                  />
                ) : (
                  <input
                    id={`profile-${f.key}`}
                    type={f.type ?? 'text'}
                    autoComplete={f.autoComplete}
                    value={draft[f.key]}
                    onChange={(e) => setDraft((d) => ({ ...d, [f.key]: e.target.value }))}
                    className="w-full rounded-xl border border-gray-300 px-4 py-2.5 font-Montserrat text-sm text-gray-900 outline-none focus:border-terracotta focus:ring-1 focus:ring-terracotta"
                  />
                )}
              </div>
            ))}
          </div>

          <div className="flex flex-col gap-1 pt-1">
            <span className="font-Montserrat text-sm font-semibold text-gray-600">Email</span>
            <span className="font-Montserrat text-sm text-gray-400">
              {values.email} · contact us to change your email
            </span>
          </div>

          <div className="flex items-center gap-3 pt-2">
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-terracotta px-6 py-2.5 font-Montserrat text-sm font-semibold text-white transition-colors hover:bg-terracotta/90 disabled:cursor-not-allowed disabled:bg-gray-300"
            >
              {saving ? 'Saving…' : 'Save changes'}
            </button>
            <button
              type="button"
              onClick={cancel}
              disabled={saving}
              className="font-Montserrat text-sm font-semibold text-gray-500 hover:text-gray-800"
            >
              Cancel
            </button>
          </div>
        </form>
      )}
    </div>
  )
}

function Row({ label, value }: { label: string; value?: string }) {
  return (
    <div className="flex flex-col sm:flex-row sm:gap-6">
      <dt className="w-40 shrink-0 font-Montserrat text-sm font-semibold text-gray-500">{label}</dt>
      <dd className="font-Montserrat text-sm text-gray-800">{value || '—'}</dd>
    </div>
  )
}

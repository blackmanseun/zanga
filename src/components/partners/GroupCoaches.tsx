'use client'

import React, { useState } from 'react'
import { PhoneInput } from 'react-international-phone'
import 'react-international-phone/style.css'
import { inviteCoach, updateCoach, setCoachDisabled, type Coach } from '@/partners/groupActions'

const inputCls =
  'w-full rounded-xl border border-gray-300 px-4 py-2.5 font-Montserrat text-sm text-gray-900 outline-none focus:border-terracotta focus:ring-1 focus:ring-terracotta'
const labelCls = 'mb-1.5 block font-Montserrat text-sm font-semibold text-gray-600'

const fullName = (c: Coach) => [c.firstName, c.lastName].filter(Boolean).join(' ') || '—'

function StatusPill({ status }: { status: string }) {
  const map: Record<string, { label: string; cls: string }> = {
    approved: { label: 'Active', cls: 'bg-olive/10 text-olive-dark' },
    pending: { label: 'Pending approval', cls: 'bg-amber-100 text-amber-700' },
    suspended: { label: 'Disabled', cls: 'bg-gray-100 text-gray-500' },
  }
  const s = map[status] ?? map.pending
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-1 font-Montserrat text-xs font-semibold ${s.cls}`}>
      {s.label}
    </span>
  )
}

export default function GroupCoaches({ initialCoaches }: { initialCoaches: Coach[] }) {
  const [coaches, setCoaches] = useState<Coach[]>(initialCoaches)
  const [adding, setAdding] = useState(false)
  const [add, setAdd] = useState({ firstName: '', lastName: '', email: '', phone: '', country: '' })
  const [addBusy, setAddBusy] = useState(false)
  const [addError, setAddError] = useState<string | null>(null)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [draft, setDraft] = useState({ firstName: '', lastName: '', phone: '', country: '' })
  const [rowBusy, setRowBusy] = useState<string | null>(null)
  const [notice, setNotice] = useState<{ ok: boolean; text: string } | null>(null)

  async function submitAdd(e: React.FormEvent) {
    e.preventDefault()
    setAddBusy(true)
    setAddError(null)
    try {
      const fd = new FormData()
      fd.set('firstName', add.firstName)
      fd.set('lastName', add.lastName)
      fd.set('email', add.email)
      fd.set('phone', add.phone)
      fd.set('country', add.country)
      const res = await inviteCoach(fd)
      if (res.ok) {
        setCoaches((c) => [res.coach, ...c])
        setAdd({ firstName: '', lastName: '', email: '', phone: '', country: '' })
        setAdding(false)
        setNotice({ ok: true, text: `${fullName(res.coach)} invited — pending Zanga approval.` })
      } else {
        setAddError(res.error)
      }
    } catch {
      setAddError('Something went wrong. Please try again.')
    } finally {
      setAddBusy(false)
    }
  }

  function startEdit(c: Coach) {
    setEditingId(c.id)
    setDraft({ firstName: c.firstName, lastName: c.lastName, phone: c.phone, country: c.country })
    setNotice(null)
  }

  async function submitEdit(e: React.FormEvent) {
    e.preventDefault()
    if (!editingId) return
    if (!draft.firstName.trim() || !draft.lastName.trim()) {
      setNotice({ ok: false, text: 'First and last name are required.' })
      return
    }
    setRowBusy(editingId)
    try {
      const fd = new FormData()
      fd.set('id', editingId)
      fd.set('firstName', draft.firstName)
      fd.set('lastName', draft.lastName)
      fd.set('phone', draft.phone)
      fd.set('country', draft.country)
      const res = await updateCoach(fd)
      if (res.ok) {
        setCoaches((list) =>
          list.map((c) => (c.id === editingId ? { ...c, ...draft } : c)),
        )
        setEditingId(null)
        setNotice({ ok: true, text: 'Coach details updated.' })
      } else {
        setNotice({ ok: false, text: res.error })
      }
    } catch {
      setNotice({ ok: false, text: 'Something went wrong. Please try again.' })
    } finally {
      setRowBusy(null)
    }
  }

  async function toggleDisabled(c: Coach) {
    const disable = c.status === 'approved'
    setRowBusy(c.id)
    setNotice(null)
    try {
      const res = await setCoachDisabled(c.id, disable)
      if (res.ok) {
        setCoaches((list) => list.map((x) => (x.id === c.id ? { ...x, status: res.status } : x)))
        setNotice({
          ok: true,
          text: disable ? `${fullName(c)} disabled.` : `${fullName(c)} re-enabled.`,
        })
      } else {
        setNotice({ ok: false, text: res.error })
      }
    } catch {
      setNotice({ ok: false, text: 'Something went wrong. Please try again.' })
    } finally {
      setRowBusy(null)
    }
  }

  return (
    <div className="mt-6 rounded-2xl border border-gray-200 bg-white p-6 sm:p-8">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-MonaSans text-lg font-semibold text-gray-800">Your coaches</h2>
          <p className="font-Montserrat text-sm text-gray-500">
            Add coaches under your organization. New coaches are reviewed by Zanga before they can sign in.
          </p>
        </div>
        {!adding && (
          <button
            type="button"
            onClick={() => {
              setAdding(true)
              setAddError(null)
            }}
            className="rounded-xl bg-terracotta px-5 py-2.5 font-Montserrat text-sm font-semibold text-white transition-colors hover:bg-terracotta/90"
          >
            + Add coach
          </button>
        )}
      </div>

      {notice && (
        <p
          className={`mb-5 rounded-lg px-3 py-2 font-Montserrat text-sm ${
            notice.ok ? 'bg-olive/10 text-olive-dark' : 'bg-terracotta/10 text-terracotta'
          }`}
        >
          {notice.text}
        </p>
      )}

      {adding && (
        <form onSubmit={submitAdd} className="mb-6 rounded-xl border border-gray-200 bg-gray-50/60 p-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="c-first" className={labelCls}>First name<span className="text-terracotta"> *</span></label>
              <input id="c-first" className={inputCls} value={add.firstName} onChange={(e) => setAdd((a) => ({ ...a, firstName: e.target.value }))} />
            </div>
            <div>
              <label htmlFor="c-last" className={labelCls}>Last name<span className="text-terracotta"> *</span></label>
              <input id="c-last" className={inputCls} value={add.lastName} onChange={(e) => setAdd((a) => ({ ...a, lastName: e.target.value }))} />
            </div>
            <div>
              <label htmlFor="c-email" className={labelCls}>Email<span className="text-terracotta"> *</span></label>
              <input id="c-email" type="email" className={inputCls} value={add.email} onChange={(e) => setAdd((a) => ({ ...a, email: e.target.value }))} />
            </div>
            <div>
              <label htmlFor="c-phone" className={labelCls}>Phone</label>
              <PhoneInput
                defaultCountry="zm"
                value={add.phone}
                onChange={(value) => setAdd((a) => ({ ...a, phone: value }))}
                inputProps={{ id: 'c-phone' }}
                className="zanga-phone-input"
              />
            </div>
            <div>
              <label htmlFor="c-country" className={labelCls}>Country</label>
              <input id="c-country" type="text" autoComplete="country-name" className={inputCls} value={add.country} onChange={(e) => setAdd((a) => ({ ...a, country: e.target.value }))} />
            </div>
          </div>
          {addError && <p className="mt-3 font-Montserrat text-sm text-terracotta">{addError}</p>}
          <div className="mt-4 flex items-center gap-3">
            <button type="submit" disabled={addBusy} className="rounded-xl bg-terracotta px-6 py-2.5 font-Montserrat text-sm font-semibold text-white transition-colors hover:bg-terracotta/90 disabled:bg-gray-300">
              {addBusy ? 'Inviting…' : 'Invite coach'}
            </button>
            <button type="button" onClick={() => setAdding(false)} disabled={addBusy} className="font-Montserrat text-sm font-semibold text-gray-500 hover:text-gray-800">
              Cancel
            </button>
          </div>
        </form>
      )}

      {coaches.length === 0 ? (
        <p className="rounded-xl border border-dashed border-gray-200 px-4 py-8 text-center font-Montserrat text-sm text-gray-400">
          No coaches yet. Add your first coach above.
        </p>
      ) : (
        <ul className="divide-y divide-gray-100">
          {coaches.map((c) => {
            const busy = rowBusy === c.id
            if (editingId === c.id) {
              return (
                <li key={c.id} className="py-4">
                  <form onSubmit={submitEdit} className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <input className={inputCls} value={draft.firstName} onChange={(e) => setDraft((d) => ({ ...d, firstName: e.target.value }))} placeholder="First name" />
                    <input className={inputCls} value={draft.lastName} onChange={(e) => setDraft((d) => ({ ...d, lastName: e.target.value }))} placeholder="Last name" />
                    <PhoneInput
                      defaultCountry="zm"
                      value={draft.phone}
                      onChange={(value) => setDraft((d) => ({ ...d, phone: value }))}
                      className="zanga-phone-input"
                    />
                    <input className={inputCls} value={draft.country} onChange={(e) => setDraft((d) => ({ ...d, country: e.target.value }))} placeholder="Country" />
                    <div className="flex items-center gap-3 sm:col-span-2">
                      <button type="submit" disabled={busy} className="rounded-xl bg-terracotta px-5 py-2 font-Montserrat text-sm font-semibold text-white hover:bg-terracotta/90 disabled:bg-gray-300">
                        {busy ? 'Saving…' : 'Save'}
                      </button>
                      <button type="button" onClick={() => setEditingId(null)} disabled={busy} className="font-Montserrat text-sm font-semibold text-gray-500 hover:text-gray-800">
                        Cancel
                      </button>
                    </div>
                  </form>
                </li>
              )
            }
            return (
              <li key={c.id} className="flex flex-wrap items-center justify-between gap-3 py-4">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-Montserrat font-medium text-gray-900">{fullName(c)}</span>
                    <StatusPill status={c.status} />
                  </div>
                  <p className="font-Montserrat text-sm text-gray-500">
                    {c.email}
                    {c.phone ? ` · ${c.phone}` : ''}
                    {c.country ? ` · ${c.country}` : ''}
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <button
                    type="button"
                    onClick={() => startEdit(c)}
                    disabled={busy}
                    className="font-Montserrat text-sm font-semibold text-terracotta hover:underline disabled:opacity-60"
                  >
                    Edit
                  </button>
                  {c.status === 'pending' ? (
                    <span className="font-Montserrat text-xs text-gray-400">Awaiting Zanga approval</span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => toggleDisabled(c)}
                      disabled={busy}
                      className="font-Montserrat text-sm font-semibold text-gray-600 hover:text-gray-900 disabled:opacity-60"
                    >
                      {busy ? '…' : c.status === 'approved' ? 'Disable' : 'Enable'}
                    </button>
                  )}
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}

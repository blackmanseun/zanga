'use client'

import React, { useState } from 'react'
import { changePartnerPassword } from '@/partners/actions'

const MIN_PASSWORD = 8

export default function PartnerPasswordForm() {
  const [open, setOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null)
  const [fields, setFields] = useState({ currentPassword: '', password: '', confirmPassword: '' })

  function reset() {
    setFields({ currentPassword: '', password: '', confirmPassword: '' })
  }

  function cancel() {
    reset()
    setMessage(null)
    setOpen(false)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setMessage(null)
    if (fields.password.length < MIN_PASSWORD) {
      setMessage({ ok: false, text: `New password must be at least ${MIN_PASSWORD} characters.` })
      return
    }
    if (fields.password !== fields.confirmPassword) {
      setMessage({ ok: false, text: 'The two new passwords do not match.' })
      return
    }
    setSaving(true)
    try {
      const fd = new FormData()
      fd.set('currentPassword', fields.currentPassword)
      fd.set('password', fields.password)
      fd.set('confirmPassword', fields.confirmPassword)
      const result = await changePartnerPassword(fd)
      if (result.ok) {
        setMessage({ ok: true, text: result.message ?? 'Your password has been changed.' })
        reset()
        setOpen(false)
      } else {
        setMessage({ ok: false, text: result.error })
      }
    } catch {
      setMessage({ ok: false, text: 'Something went wrong. Please try again.' })
    } finally {
      setSaving(false)
    }
  }

  const inputClass =
    'w-full rounded-xl border border-gray-300 px-4 py-2.5 font-Montserrat text-sm text-gray-900 outline-none focus:border-terracotta focus:ring-1 focus:ring-terracotta'

  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-6 sm:p-8">
      <div className="flex items-center justify-between">
        <h2 className="font-MonaSans text-lg font-semibold text-gray-800">Password</h2>
        {!open && (
          <button
            type="button"
            onClick={() => {
              setMessage(null)
              setOpen(true)
            }}
            className="font-Montserrat text-sm font-semibold text-terracotta hover:underline"
          >
            Change password
          </button>
        )}
      </div>

      {message && (
        <p
          className={`mt-4 rounded-lg px-3 py-2 font-Montserrat text-sm ${
            message.ok ? 'bg-olive/10 text-olive-dark' : 'bg-terracotta/10 text-terracotta'
          }`}
        >
          {message.text}
        </p>
      )}

      {open && (
        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label htmlFor="currentPassword" className="mb-1.5 block font-Montserrat text-sm font-semibold text-gray-600">
              Current password
            </label>
            <input
              id="currentPassword"
              type="password"
              autoComplete="current-password"
              value={fields.currentPassword}
              onChange={(e) => setFields((f) => ({ ...f, currentPassword: e.target.value }))}
              className={inputClass}
              required
            />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="newPassword" className="mb-1.5 block font-Montserrat text-sm font-semibold text-gray-600">
                New password
              </label>
              <input
                id="newPassword"
                type="password"
                autoComplete="new-password"
                value={fields.password}
                onChange={(e) => setFields((f) => ({ ...f, password: e.target.value }))}
                className={inputClass}
                required
              />
            </div>
            <div>
              <label
                htmlFor="confirmPassword"
                className="mb-1.5 block font-Montserrat text-sm font-semibold text-gray-600"
              >
                Confirm new password
              </label>
              <input
                id="confirmPassword"
                type="password"
                autoComplete="new-password"
                value={fields.confirmPassword}
                onChange={(e) => setFields((f) => ({ ...f, confirmPassword: e.target.value }))}
                className={inputClass}
                required
              />
            </div>
          </div>
          <p className="font-Montserrat text-xs text-gray-400">At least {MIN_PASSWORD} characters.</p>

          <div className="flex items-center gap-3 pt-1">
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-terracotta px-6 py-2.5 font-Montserrat text-sm font-semibold text-white transition-colors hover:bg-terracotta/90 disabled:cursor-not-allowed disabled:bg-gray-300"
            >
              {saving ? 'Saving…' : 'Update password'}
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

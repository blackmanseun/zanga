'use client'

import React, { useState } from 'react'
import { useDocumentInfo } from '@payloadcms/ui'
import { createPartnerFromApplication } from '@/partners/applicationActions'

/**
 * A `ui` field on Partner Applications: "Approve → create partner". Creates an
 * individual partner account from the application and emails an activation link.
 */
export function ApproveApplication() {
  const { id } = useDocumentInfo()
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null)

  const run = async () => {
    if (!id) return
    setBusy(true)
    setMsg(null)
    const res = await createPartnerFromApplication(String(id))
    setBusy(false)
    if (res.ok) {
      setMsg({ ok: true, text: `Partner account created for ${res.email}. Activation email sent, and this application was marked closed.` })
    } else {
      setMsg({ ok: false, text: res.error })
    }
  }

  return (
    <div style={{ margin: '1.25rem 0', padding: '1rem 1.25rem', border: '1px solid var(--theme-elevation-150)', borderRadius: '6px', background: 'var(--theme-elevation-50)' }}>
      <h3 style={{ margin: '0 0 0.25rem', fontSize: '1rem' }}>Approve this application</h3>
      <p style={{ margin: '0 0 0.85rem', color: 'var(--theme-elevation-500)', fontSize: '0.9rem', maxWidth: '40rem' }}>
        Creates an individual partner account from this application and emails them an activation link to set their
        own password. The application is then marked <strong>closed</strong>. The name is split from the full name —
        you can refine it on the partner afterwards.
      </p>
      {!id ? (
        <p style={{ margin: 0, color: 'var(--theme-elevation-400)', fontSize: '0.85rem' }}>Save the application first.</p>
      ) : (
        <button
          type="button"
          className="btn btn--style-primary btn--size-small"
          onClick={run}
          disabled={busy}
          style={{ margin: 0, cursor: busy ? 'wait' : 'pointer' }}
        >
          {busy ? 'Creating…' : 'Approve → create partner'}
        </button>
      )}
      {msg ? (
        <p style={{ marginTop: '0.7rem', marginBottom: 0, color: msg.ok ? 'var(--theme-success-600)' : 'var(--theme-error-500)', fontSize: '0.9rem' }}>
          {msg.text}
        </p>
      ) : null}
    </div>
  )
}

export default ApproveApplication

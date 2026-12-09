'use client'

import React, { useState } from 'react'
import {
  exportPartnersCsv,
  exportOrganizationsCsv,
  exportDemoRequestsCsv,
  exportPartnerApplicationsCsv,
  type ExportResult,
} from '@/partners/exportActions'

type Kind = 'partners' | 'organizations' | 'demo-requests' | 'partner-applications'

const ACTIONS: Record<Kind, () => Promise<ExportResult>> = {
  partners: exportPartnersCsv,
  organizations: exportOrganizationsCsv,
  'demo-requests': exportDemoRequestsCsv,
  'partner-applications': exportPartnerApplicationsCsv,
}

export default function ExportCsvButton({ kind, label = 'Export CSV' }: { kind: Kind; label?: string }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const run = async () => {
    setError(null)
    setBusy(true)
    try {
      const res = await ACTIONS[kind]()
      if (!res.ok) {
        setError(res.error)
        return
      }
      // Prepend a BOM so Excel reads UTF-8 (accented names) correctly.
      const blob = new Blob(['﻿' + res.csv], { type: 'text/csv;charset=utf-8;' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = res.filename
      document.body.appendChild(a)
      a.click()
      a.remove()
      URL.revokeObjectURL(url)
    } catch {
      setError('Export failed. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.6rem' }}>
      <button
        className="btn btn--size-small btn--style-secondary"
        onClick={run}
        disabled={busy}
        style={{ cursor: busy ? 'wait' : 'pointer', margin: 0 }}
      >
        {busy ? 'Exporting…' : label}
      </button>
      {error ? <span style={{ color: 'var(--theme-error-500)', fontSize: '0.85rem' }}>{error}</span> : null}
    </span>
  )
}

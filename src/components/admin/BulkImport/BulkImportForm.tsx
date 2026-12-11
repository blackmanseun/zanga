'use client'

import React, { useMemo, useState, useTransition } from 'react'
import { parseCsv } from '@/lib/csv'
import {
  createOrganization,
  importCoachesForGroup,
  type ImportCoachesResult,
} from '@/partners/importActions'

export type GroupOption = { id: string; name: string; email: string }

const COACH_COLUMNS = ['First Name', 'Last Name', 'Email', 'Cell', 'Address', 'City', 'Country']

const card: React.CSSProperties = {
  border: '1px solid var(--theme-elevation-150)',
  borderRadius: 'var(--style-radius-m, 6px)',
  padding: '1.5rem',
  marginBottom: '2rem',
  background: 'var(--theme-elevation-0)',
}
const label: React.CSSProperties = {
  display: 'block',
  fontSize: '0.8rem',
  marginBottom: '0.25rem',
  color: 'var(--theme-elevation-600)',
}
const input: React.CSSProperties = {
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
  label: text,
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
      <label style={label}>
        {text}
        {required ? ' *' : ''}
      </label>
      <input style={input} type={type} value={value} onChange={(e) => onChange(e.target.value)} />
    </div>
  )
}

export default function BulkImportForm({ groups }: { groups: GroupOption[] }) {
  // Organization form
  const [org, setOrg] = useState({
    organisationName: '',
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    country: '',
  })
  const [orgPending, startOrg] = useTransition()
  const [orgMsg, setOrgMsg] = useState<{ ok: boolean; text: string } | null>(null)
  const [localGroups, setLocalGroups] = useState<GroupOption[]>(groups)

  // Coaches import
  const [selectedGroup, setSelectedGroup] = useState<string>(groups[0]?.id ?? '')
  const [csvText, setCsvText] = useState('')
  const [fileName, setFileName] = useState('')
  const [coachPending, startCoach] = useTransition()
  const [summary, setSummary] = useState<ImportCoachesResult | null>(null)

  const preview = useMemo(() => {
    if (!csvText) return []
    try {
      return parseCsv(csvText)
    } catch {
      return []
    }
  }, [csvText])

  const setOrgField = (k: keyof typeof org) => (v: string) => setOrg((p) => ({ ...p, [k]: v }))

  const submitOrg = () => {
    setOrgMsg(null)
    startOrg(async () => {
      const res = await createOrganization(org)
      if (!res.ok) {
        setOrgMsg({ ok: false, text: res.error })
        return
      }
      const name = org.organisationName.trim()
      const entry: GroupOption = { id: res.id, name, email: res.email }
      setLocalGroups((prev) => (prev.some((g) => g.id === res.id) ? prev : [...prev, entry].sort((a, b) => a.name.localeCompare(b.name))))
      setSelectedGroup(res.id)
      setOrgMsg({
        ok: true,
        text: res.existed
          ? `${res.email} already existed as an organization — selected it below for coaches.`
          : `Created “${name}” and emailed ${res.email} an activation link. Selected below for coaches.`,
      })
      setOrg({ organisationName: '', firstName: '', lastName: '', email: '', phone: '', address: '', city: '', country: '' })
    })
  }

  const onFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    setSummary(null)
    if (!file) {
      setCsvText('')
      setFileName('')
      return
    }
    setFileName(file.name)
    setCsvText(await file.text())
  }

  const submitCoaches = () => {
    setSummary(null)
    startCoach(async () => {
      const res = await importCoachesForGroup(selectedGroup, csvText)
      setSummary(res)
      if (res.ok) {
        setCsvText('')
        setFileName('')
      }
    })
  }

  return (
    <div style={{ maxWidth: '48rem' }}>
      {/* 1 — Add an organization */}
      <div style={card}>
        <h2 style={{ marginTop: 0 }}>1. Add an organization</h2>
        <p style={{ color: 'var(--theme-elevation-500)', marginTop: 0 }}>
          Creates a group account (approved) and emails the contact a one-time link to set their password.
        </p>
        <div style={grid2}>
          <Field label="Organisation name" value={org.organisationName} onChange={setOrgField('organisationName')} required />
          <Field label="Contact email" value={org.email} onChange={setOrgField('email')} type="email" required />
          <Field label="Contact first name" value={org.firstName} onChange={setOrgField('firstName')} required />
          <Field label="Contact last name" value={org.lastName} onChange={setOrgField('lastName')} required />
          <Field label="Phone" value={org.phone} onChange={setOrgField('phone')} />
          <Field label="Country" value={org.country} onChange={setOrgField('country')} />
          <Field label="Address" value={org.address} onChange={setOrgField('address')} />
          <Field label="City" value={org.city} onChange={setOrgField('city')} />
        </div>
        <button className="btn btn--style-primary btn--size-medium" onClick={submitOrg} disabled={orgPending} style={{ cursor: orgPending ? 'wait' : 'pointer' }}>
          {orgPending ? 'Creating…' : 'Create organization'}
        </button>
        {orgMsg ? (
          <p style={{ marginTop: '0.75rem', color: orgMsg.ok ? 'var(--theme-success-500)' : 'var(--theme-error-500)' }}>
            {orgMsg.text}
          </p>
        ) : null}
      </div>

      {/* 2 — Add coaches */}
      <div style={card}>
        <h2 style={{ marginTop: 0 }}>2. Add coaches to an organization</h2>
        <p style={{ color: 'var(--theme-elevation-500)', marginTop: 0 }}>
          Upload a CSV of coaches for the selected organization. Each is created (approved) and emailed an activation
          link. Re-running is safe — existing emails are skipped.
        </p>

        <div style={{ marginBottom: '1rem' }}>
          <label style={label}>Organization *</label>
          {localGroups.length ? (
            <select style={input} value={selectedGroup} onChange={(e) => setSelectedGroup(e.target.value)}>
              {localGroups.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name} ({g.email})
                </option>
              ))}
            </select>
          ) : (
            <p style={{ color: 'var(--theme-elevation-500)' }}>No organizations yet — add one above first.</p>
          )}
        </div>

        <div style={{ marginBottom: '1rem' }}>
          <label style={label}>Coaches CSV *</label>
          <input type="file" accept=".csv,text/csv" onChange={onFile} />
          <p style={{ fontSize: '0.78rem', color: 'var(--theme-elevation-450)', marginTop: '0.35rem' }}>
            Columns: {COACH_COLUMNS.join(', ')} (header row required).
          </p>
        </div>

        {preview.length ? (
          <p style={{ color: 'var(--theme-elevation-600)' }}>
            {fileName}: <strong>{preview.length}</strong> row{preview.length === 1 ? '' : 's'} parsed.
          </p>
        ) : null}

        <button
          className="btn btn--style-primary btn--size-medium"
          onClick={submitCoaches}
          disabled={coachPending || !selectedGroup || !csvText}
          style={{ cursor: coachPending ? 'wait' : 'pointer' }}
        >
          {coachPending ? 'Importing…' : 'Import coaches'}
        </button>

        {summary ? (
          summary.ok ? (
            <div style={{ marginTop: '1rem' }}>
              <p style={{ fontWeight: 600 }}>
                Created {summary.created} · Skipped {summary.skipped} · Failed {summary.failed}
              </p>
              {summary.rows.length ? (
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
                  <thead>
                    <tr>
                      <th style={{ textAlign: 'left', padding: '0.3rem', borderBottom: '1px solid var(--theme-elevation-150)' }}>Coach</th>
                      <th style={{ textAlign: 'left', padding: '0.3rem', borderBottom: '1px solid var(--theme-elevation-150)' }}>Email</th>
                      <th style={{ textAlign: 'left', padding: '0.3rem', borderBottom: '1px solid var(--theme-elevation-150)' }}>Result</th>
                    </tr>
                  </thead>
                  <tbody>
                    {summary.rows.map((r, i) => (
                      <tr key={`${r.email}-${i}`}>
                        <td style={{ padding: '0.3rem', borderBottom: '1px solid var(--theme-elevation-100)' }}>{r.name}</td>
                        <td style={{ padding: '0.3rem', borderBottom: '1px solid var(--theme-elevation-100)' }}>{r.email}</td>
                        <td style={{ padding: '0.3rem', borderBottom: '1px solid var(--theme-elevation-100)' }}>
                          {r.outcome}
                          {r.message ? ` — ${r.message}` : ''}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : null}
            </div>
          ) : (
            <p style={{ marginTop: '1rem', color: 'var(--theme-error-500)' }}>{summary.error}</p>
          )
        ) : null}
      </div>
    </div>
  )
}

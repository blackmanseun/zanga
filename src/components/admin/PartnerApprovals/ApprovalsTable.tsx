'use client'

import React, { useEffect, useMemo, useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from '@payloadcms/ui'
import { setPartnerStatus, setPartnersStatus } from '@/partners/adminActions'

export type PendingPartner = {
  id: string
  firstName?: string
  lastName?: string
  email: string
  phone?: string | null
  country?: string | null
  source?: string
  accountType?: string | null
  organisationName?: string | null
  createdAt?: string
}

const PAGE_SIZE = 8

const isGroup = (p: PendingPartner) => p.accountType === 'group'

const fullName = (p: PendingPartner) =>
  [p.firstName, p.lastName].filter(Boolean).join(' ') || '—'

/** The headline name in the table: the organization name for groups, else the person. */
const displayName = (p: PendingPartner) => (isGroup(p) ? p.organisationName || '—' : fullName(p))

const initials = (p: PendingPartner) => {
  const source =
    isGroup(p) && p.organisationName
      ? p.organisationName.split(/\s+/).filter(Boolean)
      : ([p.firstName, p.lastName].filter(Boolean) as string[])
  const base = source.length ? source : [p.email]
  return base
    .map((s) => s[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()
}

const sourceLabel = (source?: string) =>
  source === 'migrated' ? 'CSV' : source === 'group' ? 'Group sign-up' : 'Individual sign-up'

const typeLabel = (p: PendingPartner) => (isGroup(p) ? 'Organization' : 'Individual')

const formatDate = (value?: string) => {
  if (!value) return '—'
  try {
    return new Date(value).toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    })
  } catch {
    return '—'
  }
}

const csvCell = (v: string) => (/[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v)

/** Build a compact page list like [1, 2, 3, '…', 24] around the current page. */
function pageList(current: number, total: number): (number | '…')[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1)
  const pages = new Set<number>([1, total, current, current - 1, current + 1])
  const sorted = [...pages].filter((p) => p >= 1 && p <= total).sort((a, b) => a - b)
  const out: (number | '…')[] = []
  let prev = 0
  for (const p of sorted) {
    if (p - prev > 1) out.push('…')
    out.push(p)
    prev = p
  }
  return out
}

export function ApprovalsTable({ rows: initial }: { rows: PendingPartner[] }) {
  const [rows, setRows] = useState<PendingPartner[]>(initial)
  const [query, setQuery] = useState('')
  const [source, setSource] = useState('all')
  const [country, setCountry] = useState('all')
  const [page, setPage] = useState(1)
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [busyId, setBusyId] = useState<string | null>(null)
  const [bulkBusy, setBulkBusy] = useState(false)
  const [, startTransition] = useTransition()
  const router = useRouter()

  const countries = useMemo(
    () => [...new Set(rows.map((r) => r.country).filter(Boolean) as string[])].sort(),
    [rows],
  )

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return rows.filter((r) => {
      if (source !== 'all' && (r.source ?? 'self-signup') !== source) return false
      if (country !== 'all' && r.country !== country) return false
      if (!q) return true
      return (
        fullName(r).toLowerCase().includes(q) ||
        r.email.toLowerCase().includes(q) ||
        (r.phone ?? '').toLowerCase().includes(q)
      )
    })
  }, [rows, query, source, country])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))

  useEffect(() => {
    if (page > totalPages) setPage(totalPages)
  }, [page, totalPages])

  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
  const pageIds = paged.map((p) => p.id)
  const allPageSelected = pageIds.length > 0 && pageIds.every((id) => selected.has(id))

  const toggle = (id: string) =>
    setSelected((s) => {
      const next = new Set(s)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })

  const toggleAllPage = () =>
    setSelected((s) => {
      const next = new Set(s)
      if (allPageSelected) pageIds.forEach((id) => next.delete(id))
      else pageIds.forEach((id) => next.add(id))
      return next
    })

  const removeRows = (ids: string[]) => {
    const idSet = new Set(ids)
    setRows((current) => current.filter((r) => !idSet.has(r.id)))
    setSelected((s) => {
      const next = new Set(s)
      ids.forEach((id) => next.delete(id))
      return next
    })
  }

  const act = (partner: PendingPartner, status: 'approved' | 'suspended') => {
    setBusyId(partner.id)
    startTransition(async () => {
      const res = await setPartnerStatus(partner.id, status)
      setBusyId(null)
      if (res.ok) {
        removeRows([partner.id])
        toast.success(
          status === 'approved'
            ? `${fullName(partner)} approved — a login email is on its way.`
            : `${fullName(partner)} declined.`,
        )
        router.refresh()
      } else {
        toast.error(res.error)
      }
    })
  }

  const bulk = (status: 'approved' | 'suspended') => {
    const ids = [...selected]
    if (ids.length === 0) return
    setBulkBusy(true)
    startTransition(async () => {
      const res = await setPartnersStatus(ids, status)
      setBulkBusy(false)
      if (res.ok) {
        removeRows(ids)
        toast.success(
          `${ids.length} partner${ids.length === 1 ? '' : 's'} ${
            status === 'approved' ? 'approved' : 'declined'
          }.`,
        )
        router.refresh()
      } else {
        toast.error(res.error)
      }
    })
  }

  const exportCsv = () => {
    const header = ['Name', 'Type', 'Organization', 'Email', 'Phone', 'Country', 'Source', 'Requested']
    const body = filtered.map((p) => [
      fullName(p),
      typeLabel(p),
      p.organisationName ?? '',
      p.email,
      p.phone ?? '',
      p.country ?? '',
      sourceLabel(p.source),
      formatDate(p.createdAt),
    ])
    const csv = [header, ...body].map((r) => r.map(csvCell).join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'pending-partners.csv'
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="zanga-approvals">
      {/* Toolbar */}
      <div className="zanga-approvals__toolbar">
        <div className="zanga-approvals__search">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2" />
            <path d="m20 20-3-3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
          <input
            type="search"
            value={query}
            placeholder="Search by name, email or phone"
            onChange={(e) => {
              setQuery(e.target.value)
              setPage(1)
            }}
          />
        </div>
        <div className="zanga-approvals__toolbar-actions">
          <button
            type="button"
            className="zanga-btn zanga-btn--ghost"
            onClick={exportCsv}
            disabled={filtered.length === 0}
          >
            Export CSV
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="zanga-approvals__filters">
        <label>
          <span>Source</span>
          <select
            value={source}
            onChange={(e) => {
              setSource(e.target.value)
              setPage(1)
            }}
          >
            <option value="all">All sources</option>
            <option value="self-signup">Individual sign-up</option>
            <option value="group">Group sign-up</option>
            <option value="migrated">CSV</option>
          </select>
        </label>
        <label>
          <span>Country</span>
          <select
            value={country}
            onChange={(e) => {
              setCountry(e.target.value)
              setPage(1)
            }}
          >
            <option value="all">All countries</option>
            {countries.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </label>
        <span className="zanga-approvals__count">
          {filtered.length} pending
          {filtered.length !== rows.length ? ` of ${rows.length}` : ''}
        </span>
      </div>

      {/* Bulk action bar */}
      {selected.size > 0 && (
        <div className="zanga-approvals__bulk">
          <span>
            {selected.size} selected
          </span>
          <div className="zanga-approvals__bulk-actions">
            <button
              type="button"
              className="zanga-btn zanga-btn--primary"
              disabled={bulkBusy}
              onClick={() => bulk('approved')}
            >
              {bulkBusy ? 'Working…' : 'Approve selected'}
            </button>
            <button
              type="button"
              className="zanga-btn zanga-btn--ghost"
              disabled={bulkBusy}
              onClick={() => bulk('suspended')}
            >
              Decline selected
            </button>
          </div>
        </div>
      )}

      {/* Table */}
      <div className="zanga-approvals__table-wrap">
        <table className="zanga-approvals__table">
          <thead>
            <tr>
              <th className="zanga-approvals__check">
                <input
                  type="checkbox"
                  aria-label="Select all on this page"
                  checked={allPageSelected}
                  onChange={toggleAllPage}
                />
              </th>
              <th>Partner</th>
              <th>Type</th>
              <th>Phone</th>
              <th>Country</th>
              <th>Source</th>
              <th>Requested</th>
              <th>Status</th>
              <th className="zanga-approvals__action-col">Action</th>
            </tr>
          </thead>
          <tbody>
            {paged.length === 0 ? (
              <tr>
                <td colSpan={9} className="zanga-approvals__empty">
                  {rows.length === 0
                    ? 'No partners are waiting for approval. 🎉'
                    : 'No partners match these filters.'}
                </td>
              </tr>
            ) : (
              paged.map((p) => {
                const busy = busyId === p.id
                return (
                  <tr key={p.id} className={selected.has(p.id) ? 'is-selected' : undefined}>
                    <td className="zanga-approvals__check">
                      <input
                        type="checkbox"
                        aria-label={`Select ${fullName(p)}`}
                        checked={selected.has(p.id)}
                        onChange={() => toggle(p.id)}
                      />
                    </td>
                    <td>
                      <div className="zanga-approvals__partner">
                        <span className="zanga-approvals__avatar">{initials(p)}</span>
                        <div className="zanga-approvals__who">
                          <span className="zanga-approvals__name">{displayName(p)}</span>
                          <span className="zanga-approvals__email">
                            {isGroup(p) && p.firstName ? `${fullName(p)} · ${p.email}` : p.email}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className="zanga-pill">{typeLabel(p)}</span>
                    </td>
                    <td>{p.phone || '—'}</td>
                    <td>{p.country || '—'}</td>
                    <td>
                      <span className="zanga-pill">{sourceLabel(p.source)}</span>
                    </td>
                    <td>{formatDate(p.createdAt)}</td>
                    <td>
                      <span className="zanga-pill zanga-pill--pending">
                        <i aria-hidden="true" /> Pending
                      </span>
                    </td>
                    <td className="zanga-approvals__action-col">
                      <div className="zanga-approvals__actions">
                        <button
                          type="button"
                          className="zanga-btn zanga-btn--primary"
                          disabled={busy}
                          onClick={() => act(p, 'approved')}
                        >
                          {busy ? 'Working…' : 'Approve'}
                        </button>
                        <button
                          type="button"
                          className="zanga-btn zanga-btn--ghost"
                          disabled={busy}
                          onClick={() => act(p, 'suspended')}
                        >
                          Decline
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="zanga-approvals__pagination">
          <button
            type="button"
            aria-label="Previous page"
            disabled={page === 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
          >
            &#8249;
          </button>
          {pageList(page, totalPages).map((n, i) =>
            n === '…' ? (
              <span key={`gap-${i}`} className="zanga-approvals__gap">
                …
              </span>
            ) : (
              <button
                key={n}
                type="button"
                className={n === page ? 'is-active' : undefined}
                onClick={() => setPage(n)}
              >
                {n}
              </button>
            ),
          )}
          <button
            type="button"
            aria-label="Next page"
            disabled={page === totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
          >
            &#8250;
          </button>
        </div>
      )}
    </div>
  )
}

export default ApprovalsTable

'use client'

import React, { useEffect, useMemo, useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from '@payloadcms/ui'
import { setProductActive, setProductsActive } from '@/products/adminActions'

export type CatalogueProduct = {
  id: string
  title: string
  accessLevel: 'public' | 'partner-only' | string
  active: boolean
  prices: { currency: string; amount: number }[]
  createdAt?: string
}

const PAGE_SIZE = 8

const accessLabel = (a: string) => (a === 'partner-only' ? 'Partner only' : 'Public')

const formatPrices = (prices: CatalogueProduct['prices']) => {
  if (!prices || prices.length === 0) return '—'
  const parts = prices
    .filter((p) => p && p.currency)
    .map((p) => `${p.currency} ${Number(p.amount ?? 0).toLocaleString()}`)
  if (parts.length === 0) return '—'
  if (parts.length <= 2) return parts.join(' · ')
  return `${parts.slice(0, 2).join(' · ')} +${parts.length - 2}`
}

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

export function CatalogueTable({ rows: initial }: { rows: CatalogueProduct[] }) {
  const [rows, setRows] = useState<CatalogueProduct[]>(initial)
  const [query, setQuery] = useState('')
  const [access, setAccess] = useState('all')
  const [status, setStatus] = useState('all')
  const [page, setPage] = useState(1)
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [busyId, setBusyId] = useState<string | null>(null)
  const [bulkBusy, setBulkBusy] = useState(false)
  const [, startTransition] = useTransition()
  const router = useRouter()

  // Keep local state in step if the server view re-renders with fresh data.
  useEffect(() => setRows(initial), [initial])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return rows.filter((r) => {
      if (access !== 'all' && r.accessLevel !== access) return false
      if (status === 'active' && !r.active) return false
      if (status === 'hidden' && r.active) return false
      if (!q) return true
      return r.title.toLowerCase().includes(q)
    })
  }, [rows, query, access, status])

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

  const applyLocal = (ids: string[], active: boolean) => {
    const idSet = new Set(ids)
    setRows((current) => current.map((r) => (idSet.has(r.id) ? { ...r, active } : r)))
  }

  const toggleStatus = (product: CatalogueProduct) => {
    const next = !product.active
    setBusyId(product.id)
    startTransition(async () => {
      const res = await setProductActive(product.id, next)
      setBusyId(null)
      if (res.ok) {
        applyLocal([product.id], next)
        toast.success(`${product.title} is now ${next ? 'active' : 'hidden'}.`)
        router.refresh()
      } else {
        toast.error(res.error)
      }
    })
  }

  const bulk = (active: boolean) => {
    const ids = [...selected]
    if (ids.length === 0) return
    setBulkBusy(true)
    startTransition(async () => {
      const res = await setProductsActive(ids, active)
      setBulkBusy(false)
      if (res.ok) {
        applyLocal(ids, active)
        setSelected(new Set())
        toast.success(
          `${ids.length} product${ids.length === 1 ? '' : 's'} set to ${active ? 'active' : 'hidden'}.`,
        )
        router.refresh()
      } else {
        toast.error(res.error)
      }
    })
  }

  const exportCsv = () => {
    const header = ['Title', 'Access', 'Status', 'Prices', 'Created']
    const body = filtered.map((p) => [
      p.title,
      accessLabel(p.accessLevel),
      p.active ? 'Active' : 'Hidden',
      formatPrices(p.prices).replace(/ · /g, '; '),
      formatDate(p.createdAt),
    ])
    const csv = [header, ...body].map((r) => r.map(csvCell).join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'catalogue.csv'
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
            placeholder="Search products by name"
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
          <a className="zanga-btn zanga-btn--primary" href="/admin/collections/products/create">
            New product
          </a>
        </div>
      </div>

      {/* Filters */}
      <div className="zanga-approvals__filters">
        <label>
          <span>Access</span>
          <select
            value={access}
            onChange={(e) => {
              setAccess(e.target.value)
              setPage(1)
            }}
          >
            <option value="all">All access</option>
            <option value="public">Public</option>
            <option value="partner-only">Partner only</option>
          </select>
        </label>
        <label>
          <span>Status</span>
          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value)
              setPage(1)
            }}
          >
            <option value="all">All status</option>
            <option value="active">Active</option>
            <option value="hidden">Hidden</option>
          </select>
        </label>
        <span className="zanga-approvals__count">
          {filtered.length} product{filtered.length === 1 ? '' : 's'}
          {filtered.length !== rows.length ? ` of ${rows.length}` : ''}
        </span>
      </div>

      {/* Bulk action bar */}
      {selected.size > 0 && (
        <div className="zanga-approvals__bulk">
          <span>{selected.size} selected</span>
          <div className="zanga-approvals__bulk-actions">
            <button
              type="button"
              className="zanga-btn zanga-btn--primary"
              disabled={bulkBusy}
              onClick={() => bulk(true)}
            >
              {bulkBusy ? 'Working…' : 'Set active'}
            </button>
            <button
              type="button"
              className="zanga-btn zanga-btn--ghost"
              disabled={bulkBusy}
              onClick={() => bulk(false)}
            >
              Set hidden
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
              <th>Product</th>
              <th>Prices</th>
              <th>Access</th>
              <th>Status</th>
              <th>Created</th>
              <th className="zanga-approvals__action-col">Action</th>
            </tr>
          </thead>
          <tbody>
            {paged.length === 0 ? (
              <tr>
                <td colSpan={7} className="zanga-approvals__empty">
                  {rows.length === 0
                    ? 'No products yet. Add your first with “New product”.'
                    : 'No products match these filters.'}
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
                        aria-label={`Select ${p.title}`}
                        checked={selected.has(p.id)}
                        onChange={() => toggle(p.id)}
                      />
                    </td>
                    <td>
                      <span className="zanga-approvals__name">{p.title}</span>
                    </td>
                    <td>{formatPrices(p.prices)}</td>
                    <td>
                      <span
                        className={
                          p.accessLevel === 'partner-only'
                            ? 'zanga-pill zanga-pill--partner'
                            : 'zanga-pill'
                        }
                      >
                        {accessLabel(p.accessLevel)}
                      </span>
                    </td>
                    <td>
                      <button
                        type="button"
                        className={`zanga-pill zanga-pill--toggle ${
                          p.active ? 'zanga-pill--active' : 'zanga-pill--hidden'
                        }`}
                        disabled={busy}
                        onClick={() => toggleStatus(p)}
                        title="Click to toggle visibility"
                      >
                        <i aria-hidden="true" /> {p.active ? 'Active' : 'Hidden'}
                      </button>
                    </td>
                    <td>{formatDate(p.createdAt)}</td>
                    <td className="zanga-approvals__action-col">
                      <div className="zanga-approvals__actions">
                        <a
                          className="zanga-btn zanga-btn--ghost"
                          href={`/admin/collections/products/${p.id}`}
                        >
                          Edit
                        </a>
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

export default CatalogueTable

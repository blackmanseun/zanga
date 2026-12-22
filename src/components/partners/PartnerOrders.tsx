import React from 'react'
import Link from 'next/link'
import { getPayload } from 'payload'
import config from '@payload-config'
import { FiShoppingBag, FiDownload } from 'react-icons/fi'
import { formatPrice } from '@/components/shop/formatPrice'

type OrderItemRaw = {
  product?: { id?: string; file?: unknown } | string | null
  title?: string
  amount?: number
}
type OrderRaw = {
  id: string
  orderRef: string
  currency: string
  total: number
  paymentStatus?: string
  fulfilmentStatus?: string
  createdAt?: string
  items?: OrderItemRaw[]
}

type DownloadLink = { productId: string; title: string }
type OrderView = {
  id: string
  orderRef: string
  date: string
  currency: string
  total: number
  paymentStatus: string
  fulfilmentStatus: string
  itemsSummary: string
  downloads: DownloadLink[]
}

const relId = (rel: unknown): string | undefined => {
  if (!rel) return undefined
  if (typeof rel === 'string') return rel
  if (typeof rel === 'object' && 'id' in (rel as Record<string, unknown>)) {
    return String((rel as { id?: unknown }).id ?? '') || undefined
  }
  return undefined
}

const formatDate = (iso?: string): string => {
  if (!iso) return ''
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}

const STATUS_STYLES: Record<string, string> = {
  paid: 'bg-olive/10 text-olive-dark',
  pending: 'bg-amber-100 text-amber-700',
  failed: 'bg-red-100 text-red-700',
}
const STATUS_LABELS: Record<string, string> = {
  paid: 'Paid',
  pending: 'Pending',
  failed: 'Failed',
}

function buildView(order: OrderRaw): OrderView {
  const items = order.items ?? []
  const firstTitle = items[0]?.title ?? 'Item'
  const itemsSummary =
    items.length <= 1 ? firstTitle : `${firstTitle} · +${items.length - 1} more`

  // A logged-in partner can download their own order's files without a token
  // (the download route authorises the owning partner's session).
  const downloads: DownloadLink[] = items
    .filter((item) => {
      const product = typeof item.product === 'object' && item.product ? item.product : null
      return Boolean(product?.file)
    })
    .map((item) => ({
      productId: relId(item.product) ?? '',
      title: item.title ?? 'Download',
    }))
    .filter((d) => d.productId)

  return {
    id: order.id,
    orderRef: order.orderRef,
    date: formatDate(order.createdAt),
    currency: order.currency,
    total: order.total,
    paymentStatus: order.paymentStatus ?? 'pending',
    fulfilmentStatus: order.fulfilmentStatus ?? 'pending',
    itemsSummary,
    downloads,
  }
}

/**
 * The signed-in partner's real orders on their account dashboard. Replaces the
 * old sample preview. Shows each order's reference, date, items, status and
 * total, with a download link per purchased file (a logged-in partner is
 * authorised for their own orders). Paid service orders (no files) show their
 * fulfilment status instead. A designed empty state is shown when there are none.
 */
export default async function PartnerOrders({ partnerId }: { partnerId: string }) {
  const payload = await getPayload({ config })

  const result = await payload
    .find({
      collection: 'orders',
      where: { partner: { equals: partnerId } },
      sort: '-createdAt',
      depth: 1,
      limit: 20,
      overrideAccess: true,
    })
    .catch(() => ({ docs: [] as unknown[] }))

  const orders = (result.docs as unknown[] as OrderRaw[]).map(buildView)

  return (
    <div className="mt-8 rounded-2xl border border-gray-200 bg-white p-6 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-MonaSans text-lg font-semibold text-gray-800">Your orders</h2>
        <Link
          href="/partners/shop"
          className="font-Montserrat text-sm font-semibold text-terracotta hover:underline"
        >
          Browse the shop →
        </Link>
      </div>

      {orders.length === 0 ? (
        <EmptyState />
      ) : (
        <ul className="mt-4 divide-y divide-gray-100">
          {orders.map((o) => (
            <li key={o.id} className="py-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0">
                  <p className="font-MonaSans text-sm font-semibold text-gray-900">{o.orderRef}</p>
                  <p className="mt-0.5 truncate font-Montserrat text-xs text-gray-500">
                    {o.date ? `${o.date} · ` : ''}
                    {o.itemsSummary}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-3">
                  <span className="font-Montserrat text-sm font-semibold text-gray-700">
                    {formatPrice(o.total, o.currency)}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-1 font-Montserrat text-xs font-semibold ${
                      STATUS_STYLES[o.paymentStatus] ?? 'bg-gray-100 text-gray-600'
                    }`}
                  >
                    {STATUS_LABELS[o.paymentStatus] ?? o.paymentStatus}
                  </span>
                </div>
              </div>

              {/* Downloads for purchased files, or the fulfilment note for a paid service */}
              {o.paymentStatus === 'paid' ? (
                o.downloads.length > 0 ? (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {o.downloads.map((d) => (
                      <a
                        key={d.productId}
                        href={`/shop/orders/${encodeURIComponent(o.orderRef)}/download/${encodeURIComponent(d.productId)}`}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 px-3 py-1.5 font-Montserrat text-xs font-semibold text-gray-700 transition-colors hover:border-olive hover:text-olive"
                      >
                        <FiDownload size={14} aria-hidden="true" />
                        {o.downloads.length === 1 ? 'Download' : d.title}
                      </a>
                    ))}
                  </div>
                ) : (
                  <p className="mt-2 font-Montserrat text-xs text-gray-400">
                    {o.fulfilmentStatus === 'delivered'
                      ? 'Delivered — our team has been in touch.'
                      : 'Paid — our team will be in touch to arrange delivery.'}
                  </p>
                )
              ) : null}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

function EmptyState() {
  return (
    <div className="mt-4 flex flex-col items-center justify-center rounded-xl border border-dashed border-gray-200 bg-gray-50/70 px-6 py-12 text-center">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-olive/10">
        <FiShoppingBag className="text-olive-dark" size={24} aria-hidden="true" />
      </div>
      <h3 className="font-MonaSans text-base font-bold text-gray-900">No orders yet</h3>
      <p className="mx-auto mt-2 max-w-sm font-Montserrat text-sm leading-relaxed text-gray-500">
        When you buy from the shop, your orders and download links will appear here.
      </p>
      <Link
        href="/partners/shop"
        className="mt-6 inline-flex items-center rounded-full bg-olive px-6 py-2.5 font-Montserrat text-sm font-semibold text-white transition-colors hover:bg-olive/90"
      >
        Browse the shop
      </Link>
    </div>
  )
}

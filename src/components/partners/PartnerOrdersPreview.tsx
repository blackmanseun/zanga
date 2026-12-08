import React from 'react'
import Link from 'next/link'

type SampleOrder = {
  ref: string
  date: string
  items: string
  status: string
}

const SAMPLE_ORDERS: SampleOrder[] = [
  {
    ref: 'ZS-261201-7F3A9C',
    date: '1 Dec 2026',
    items: 'Team Performance Diagnostic Toolkit',
    status: 'Paid',
  },
  {
    ref: 'ZS-261118-A42B10',
    date: '18 Nov 2026',
    items: 'The State of African Leadership 2026 · +1 more',
    status: 'Paid',
  },
]

/**
 * Preview of the orders list shown before the shop's payment flow goes live, so
 * the layout of real orders (and their download links) is visible. Samples only.
 */
export default function PartnerOrdersPreview() {
  return (
    <div className="mt-8 rounded-2xl border border-dashed border-gray-300 bg-white/70 p-6 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <h2 className="font-MonaSans text-lg font-semibold text-gray-800">Your orders</h2>
          <span className="rounded-full bg-gray-100 px-2.5 py-0.5 font-Montserrat text-xs font-semibold uppercase tracking-wide text-gray-500">
            Preview
          </span>
        </div>
        <Link href="/shop" className="font-Montserrat text-sm font-semibold text-terracotta hover:underline">
          Browse the shop →
        </Link>
      </div>
      <p className="mt-2 font-Montserrat text-sm text-gray-500">
        Here&apos;s how your orders will appear. Your real purchases and download links show up after your
        first checkout.
      </p>

      <ul className="mt-4 divide-y divide-gray-100">
        {SAMPLE_ORDERS.map((o) => (
          <li
            key={o.ref}
            className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="min-w-0">
              <p className="font-MonaSans text-sm font-semibold text-gray-900">{o.ref}</p>
              <p className="truncate font-Montserrat text-xs text-gray-500">
                {o.date} · {o.items}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <span className="rounded-full bg-olive/10 px-2.5 py-1 font-Montserrat text-xs font-semibold text-olive-dark">
                {o.status}
              </span>
              <span className="rounded-lg border border-gray-200 px-3 py-1.5 font-Montserrat text-xs font-semibold text-gray-400">
                Download
              </span>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}

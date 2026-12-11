'use client'

import React from 'react'
import { useShop } from './ShopProvider'
import { isCurrencyEnabled, type Currency } from './shopTypes'

/**
 * Global currency selector. One currency applies to the whole cart/order.
 * Only enabled currencies (USD at launch) can be chosen; the rest are shown
 * greyed-out with a "soon" hint until local pricing + DPO support are ready.
 */
export default function CurrencySelect({ className = '' }: { className?: string }) {
  const { currency, currencies, setCurrency } = useShop()

  return (
    <label className={`inline-flex items-center gap-2 ${className}`}>
      <span className="sr-only">Currency</span>
      <select
        value={currency}
        onChange={(e) => setCurrency(e.target.value as Currency)}
        className="rounded-md border border-gray-300 bg-white px-3 py-2 text-sm font-Montserrat text-gray-900 focus:border-terracotta focus:outline-none focus:ring-1 focus:ring-terracotta"
        aria-label="Select currency"
      >
        {currencies.map((c) => {
          const enabled = isCurrencyEnabled(c)
          return (
            <option key={c} value={c} disabled={!enabled}>
              {enabled ? c : `${c} — soon`}
            </option>
          )
        })}
      </select>
    </label>
  )
}

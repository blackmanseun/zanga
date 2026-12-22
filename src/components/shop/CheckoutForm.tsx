'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { useShop } from './ShopProvider'
import CurrencySelect from './CurrencySelect'
import ProductThumb from './ProductThumb'
import { amountIn } from './shopTypes'
import { formatPrice } from './formatPrice'
import { startCheckout } from '@/shop/actions'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

type Props = {
  /** Set when a partner is logged in — their receipt/downloads go to this address. */
  partnerEmail: string | null
  partnerFirstName: string | null
  /** False when DPO isn't configured on the server; the pay button is then disabled. */
  paymentAvailable: boolean
  /** '/shop' (main site) or '/partners/shop' (dashboard) — drives links and the DPO return. */
  basePath?: string
}

export default function CheckoutForm({
  partnerEmail,
  partnerFirstName,
  paymentAvailable,
  basePath = '/shop',
}: Props) {
  const { hydrated, items, currency, subtotal, unavailableCount } = useShop()
  const [guestEmail, setGuestEmail] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  if (!hydrated) {
    return <p className="py-20 text-center font-Montserrat text-gray-400">Loading your order…</p>
  }

  if (items.length === 0) {
    return (
      <div className="py-16 text-center">
        <p className="mb-6 font-Montserrat text-gray-500">Your cart is empty.</p>
        <Link
          href={basePath}
          className="inline-block rounded-full bg-terracotta px-8 py-3 font-Montserrat text-sm font-semibold text-white transition-colors hover:bg-terracotta/90"
        >
          Browse the shop
        </Link>
      </div>
    )
  }

  const emailValid = partnerEmail ? true : EMAIL_RE.test(guestEmail.trim())
  const canPay = paymentAvailable && unavailableCount === 0 && emailValid && !submitting

  async function handlePay() {
    setError(null)
    if (unavailableCount > 0) {
      setError(`Some items aren't priced in ${currency}. Switch currency or remove them to check out.`)
      return
    }
    setSubmitting(true)
    try {
      const result = await startCheckout({
        items: items.map((i) => ({ productId: i.productId })),
        currency,
        guestEmail: partnerEmail ? undefined : guestEmail.trim().toLowerCase(),
        returnBase: basePath,
      })
      if (result.ok) {
        // Hand off to the DPO hosted payment page. The cart is cleared on the
        // return page once payment is confirmed, so it survives a cancel.
        window.location.href = result.redirectUrl
        return
      }
      setError(result.error)
      setSubmitting(false)
    } catch {
      setError('Something went wrong starting your payment. Please try again.')
      setSubmitting(false)
    }
  }

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1fr_380px]">
      {/* Buyer details */}
      <div className="space-y-6">
        <div className="rounded-2xl border border-gray-200 bg-white p-6">
          <h2 className="mb-5 font-MonaSans text-lg font-bold text-gray-900">Your details</h2>
          {partnerEmail ? (
            <div className="rounded-xl bg-gray-50 p-4 font-Montserrat text-sm text-gray-600">
              <p>
                Signed in{partnerFirstName ? ` as ${partnerFirstName}` : ''}. Your receipt and downloads
                will be sent to{' '}
                <span className="font-semibold text-gray-900">{partnerEmail}</span>.
              </p>
            </div>
          ) : (
            <div>
              <label
                htmlFor="checkout-email"
                className="mb-1.5 block font-Montserrat text-sm font-semibold text-gray-700"
              >
                Email address
              </label>
              <input
                id="checkout-email"
                type="email"
                autoComplete="email"
                value={guestEmail}
                onChange={(e) => setGuestEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-gray-300 px-4 py-3 font-Montserrat text-sm text-gray-900 outline-none focus:border-terracotta focus:ring-1 focus:ring-terracotta"
              />
              <p className="mt-2 font-Montserrat text-xs text-gray-400">
                We&apos;ll send your receipt and download links here. Have a partner account?{' '}
                <Link href="/partners/login" className="font-semibold text-terracotta hover:underline">
                  Sign in
                </Link>{' '}
                for partner pricing.
              </p>
            </div>
          )}
        </div>

        {/* Items */}
        <div className="rounded-2xl border border-gray-200 bg-white p-6">
          <h2 className="mb-4 font-MonaSans text-lg font-bold text-gray-900">
            Your order ({items.length} item{items.length === 1 ? '' : 's'})
          </h2>
          <ul className="divide-y divide-gray-100">
            {items.map((item) => {
              const amt = amountIn(item.prices, currency)
              const available = typeof amt === 'number'
              return (
                <li key={item.productId} className="flex items-center gap-4 py-4">
                  <ProductThumb title={item.title} category={item.category} className="h-14 w-14" />
                  <div className="min-w-0 flex-1">
                    <p className="font-MonaSans font-semibold leading-snug text-gray-900">{item.title}</p>
                    <p className="font-Montserrat text-xs text-gray-400">1 · digital download</p>
                  </div>
                  <div className="font-MonaSans font-bold text-gray-900">
                    {available ? (
                      formatPrice(amt as number, currency)
                    ) : (
                      <span className="font-Montserrat text-sm font-semibold text-terracotta">
                        Not in {currency}
                      </span>
                    )}
                  </div>
                </li>
              )
            })}
          </ul>
        </div>
      </div>

      {/* Payment summary */}
      <aside className="space-y-4">
        <div className="rounded-2xl border border-gray-200 bg-white p-6">
          <h2 className="mb-5 font-MonaSans text-lg font-bold text-gray-900">Payment</h2>

          <div className="mb-4 flex items-center justify-between">
            <span className="font-Montserrat text-sm text-gray-500">Currency</span>
            <CurrencySelect />
          </div>

          <dl className="space-y-3 border-t border-gray-100 pt-4 font-Montserrat text-sm">
            <div className="flex items-center justify-between">
              <dt className="text-gray-500">Subtotal</dt>
              <dd className="font-semibold text-gray-900">{formatPrice(subtotal, currency)}</dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-gray-500">Delivery</dt>
              <dd className="font-semibold text-olive-dark">Free · instant download</dd>
            </div>
          </dl>

          <div className="mt-4 flex items-center justify-between border-t border-gray-200 pt-4">
            <span className="font-MonaSans text-base font-bold text-gray-900">Total</span>
            <span className="font-MonaSans text-2xl font-bold text-terracotta">
              {formatPrice(subtotal, currency)}
            </span>
          </div>

          {unavailableCount > 0 ? (
            <p className="mt-4 font-Montserrat text-xs text-terracotta">
              {unavailableCount} item{unavailableCount === 1 ? '' : 's'} not priced in {currency} — remove{' '}
              {unavailableCount === 1 ? 'it' : 'them'} or switch currency to check out.
            </p>
          ) : null}

          {error ? (
            <p className="mt-4 rounded-lg bg-terracotta/10 px-3 py-2 font-Montserrat text-xs text-terracotta">
              {error}
            </p>
          ) : null}

          {!paymentAvailable ? (
            <p className="mt-4 rounded-lg bg-gray-100 px-3 py-2 font-Montserrat text-xs text-gray-500">
              Online payment is being set up and isn&apos;t available just yet. Please check back shortly.
            </p>
          ) : null}

          <button
            type="button"
            onClick={handlePay}
            disabled={!canPay}
            className="mt-5 w-full rounded-xl bg-terracotta px-6 py-3.5 font-Montserrat text-sm font-semibold text-white transition-colors hover:bg-terracotta/90 disabled:cursor-not-allowed disabled:bg-gray-300"
          >
            {submitting ? 'Redirecting to payment…' : 'Pay securely →'}
          </button>

          <Link
            href={`${basePath}/cart`}
            className="mt-3 block text-center font-Montserrat text-sm font-semibold text-gray-500 hover:text-terracotta"
          >
            Back to cart
          </Link>
        </div>

        <div className="flex items-start gap-3 rounded-2xl border border-gray-200 bg-gray-50 p-5">
          <svg className="mt-0.5 h-5 w-5 shrink-0 text-terracotta" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 2 4 5v6c0 5 3.4 8.5 8 10 4.6-1.5 8-5 8-10V5l-8-3Zm-1 13-3-3 1.4-1.4L11 12.2l4.6-4.6L17 9l-6 6Z" />
          </svg>
          <div>
            <p className="font-Montserrat text-xs font-semibold uppercase tracking-wide text-gray-700">
              Secure payment
            </p>
            <p className="mt-1 font-Montserrat text-xs leading-relaxed text-gray-500">
              Payments are processed by DPO. Your files are delivered as secure, time-limited download
              links after your payment is confirmed.
            </p>
          </div>
        </div>
      </aside>
    </div>
  )
}

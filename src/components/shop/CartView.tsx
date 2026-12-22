'use client'

import React from 'react'
import Link from 'next/link'
import { useShop } from './ShopProvider'
import CurrencySelect from './CurrencySelect'
import ProductThumb from './ProductThumb'
import { amountIn } from './shopTypes'
import { formatPrice } from './formatPrice'

function TrashIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path strokeLinecap="round" strokeLinejoin="round" d="M4 7h16M10 11v6M14 11v6M5 7l1 13a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1l1-13M9 7V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v3" />
    </svg>
  )
}

/** Decorative payment-method glyphs (checkout itself lands in Step 5). */
function PaymentIcons() {
  return (
    <div className="mt-4 flex items-center justify-center gap-2 text-gray-300">
      {[0, 1, 2].map((i) => (
        <div key={i} className="flex h-6 w-9 items-center justify-center rounded border border-gray-200">
          <div className="h-1.5 w-5 rounded-sm bg-gray-200" />
        </div>
      ))}
    </div>
  )
}

/** Full-page cart (the drawer is the quick view; this is the review page). */
export default function CartView({ basePath = '/shop' }: { basePath?: string }) {
  const { hydrated, items, removeItem, clear, currency, subtotal, unavailableCount } = useShop()

  if (!hydrated) {
    return <p className="py-20 text-center font-Montserrat text-gray-400">Loading your cart…</p>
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

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1fr_360px]">
      {/* Product table */}
      <div>
        <div className="hidden border-b border-gray-200 pb-3 font-Montserrat text-xs font-semibold uppercase tracking-wider text-gray-400 sm:grid sm:grid-cols-[1fr_100px_140px] sm:gap-6">
          <span>Product</span>
          <span className="text-center">Quantity</span>
          <span className="text-right">Subtotal</span>
        </div>

        <ul>
          {items.map((item) => {
            const amt = amountIn(item.prices, currency)
            const available = typeof amt === 'number'
            return (
              <li
                key={item.productId}
                className="grid grid-cols-1 gap-4 border-b border-gray-100 py-6 sm:grid-cols-[1fr_100px_140px] sm:items-center sm:gap-6"
              >
                {/* Product */}
                <div className="flex items-start gap-4">
                  <ProductThumb title={item.title} category={item.category} className="h-16 w-16" />
                  <div className="min-w-0">
                    <Link
                      href={`${basePath}/${item.productId}`}
                      className="font-MonaSans font-semibold leading-snug text-gray-900 hover:text-terracotta"
                    >
                      {item.title}
                    </Link>
                    {available ? (
                      <p className="mt-1 font-Montserrat text-sm text-gray-500">
                        {formatPrice(amt as number, currency)}
                      </p>
                    ) : (
                      <p className="mt-1 font-Montserrat text-sm text-terracotta">Not priced in {currency}</p>
                    )}
                    <button
                      type="button"
                      onClick={() => removeItem(item.productId)}
                      className="mt-2 inline-flex items-center gap-1 font-Montserrat text-xs font-semibold text-gray-400 transition-colors hover:text-terracotta"
                    >
                      <TrashIcon className="h-3.5 w-3.5" />
                      Remove
                    </button>
                  </div>
                </div>

                {/* Quantity (digital download — fixed at 1) */}
                <div className="font-Montserrat text-sm text-gray-500 sm:text-center">
                  <span className="sm:hidden">Quantity: </span>
                  <span className="inline-flex h-8 min-w-[2rem] items-center justify-center rounded-md border border-gray-200 px-2 font-semibold text-gray-700">
                    1
                  </span>
                </div>

                {/* Subtotal */}
                <div className="font-MonaSans font-bold text-gray-900 sm:text-right">
                  {available ? (
                    formatPrice(amt as number, currency)
                  ) : (
                    <span className="text-sm font-normal text-gray-400">—</span>
                  )}
                </div>
              </li>
            )
          })}
        </ul>

        <div className="mt-6 flex items-center justify-between">
          <Link
            href={basePath}
            className="inline-flex items-center gap-1.5 font-Montserrat text-sm font-semibold text-terracotta hover:underline"
          >
            <span aria-hidden="true">&larr;</span> Continue Shopping
          </Link>
          <button
            type="button"
            onClick={clear}
            className="font-Montserrat text-sm text-gray-400 hover:text-terracotta"
          >
            Clear cart
          </button>
        </div>
      </div>

      {/* Order summary + guarantee */}
      <aside className="space-y-4">
        <div className="rounded-2xl border border-gray-200 bg-white p-6">
          <h2 className="mb-5 font-MonaSans text-lg font-bold text-gray-900">Order Summary</h2>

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

          {unavailableCount > 0 ? (
            <p className="mt-4 font-Montserrat text-xs text-terracotta">
              {unavailableCount} item{unavailableCount === 1 ? '' : 's'} not priced in {currency} — remove{' '}
              {unavailableCount === 1 ? 'it' : 'them'} or switch currency to check out.
            </p>
          ) : null}

          <div className="mt-4 flex items-center justify-between border-t border-gray-200 pt-4">
            <span className="font-MonaSans text-base font-bold text-gray-900">Total</span>
            <span className="font-MonaSans text-2xl font-bold text-terracotta">
              {formatPrice(subtotal, currency)}
            </span>
          </div>

          {unavailableCount > 0 ? (
            <button
              type="button"
              disabled
              title={`Some items aren't priced in ${currency}.`}
              className="mt-5 w-full cursor-not-allowed rounded-xl bg-gray-300 px-6 py-3.5 font-Montserrat text-sm font-semibold text-white"
            >
              Proceed to Checkout &rarr;
            </button>
          ) : (
            <Link
              href={`${basePath}/checkout`}
              className="mt-5 block w-full rounded-xl bg-terracotta px-6 py-3.5 text-center font-Montserrat text-sm font-semibold text-white transition-colors hover:bg-terracotta/90"
            >
              Proceed to Checkout &rarr;
            </Link>
          )}

          <PaymentIcons />
          <p className="mt-3 text-center font-Montserrat text-xs text-gray-400">
            Secure payment powered by DPO.
          </p>
        </div>

        <div className="flex items-start gap-3 rounded-2xl border border-gray-200 bg-gray-50 p-5">
          <svg className="mt-0.5 h-5 w-5 shrink-0 text-terracotta" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 2 4 5v6c0 5 3.4 8.5 8 10 4.6-1.5 8-5 8-10V5l-8-3Zm-1 13-3-3 1.4-1.4L11 12.2l4.6-4.6L17 9l-6 6Z" />
          </svg>
          <div>
            <p className="font-Montserrat text-xs font-semibold uppercase tracking-wide text-gray-700">
              Secure download guarantee
            </p>
            <p className="mt-1 font-Montserrat text-xs leading-relaxed text-gray-500">
              Every purchase is delivered as a secure, time-limited download link after a verified payment.
            </p>
          </div>
        </div>
      </aside>
    </div>
  )
}

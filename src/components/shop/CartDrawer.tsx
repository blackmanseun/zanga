'use client'

import React, { useEffect } from 'react'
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

export default function CartDrawer({ basePath = '/shop' }: { basePath?: string }) {
  const { isOpen, closeCart, items, removeItem, currency, subtotal, unavailableCount, count } = useShop()

  // Close on Escape and lock page scroll while open (no double scroll bars).
  useEffect(() => {
    if (!isOpen) return
    const root = document.documentElement
    const previousOverflow = root.style.overflow
    root.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeCart()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      root.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKey)
    }
  }, [isOpen, closeCart])

  return (
    <>
      {/* Backdrop */}
      <div
        onClick={closeCart}
        aria-hidden="true"
        className={`fixed inset-0 z-[110] bg-black/40 transition-opacity duration-300 ${
          isOpen ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
      />

      {/* Panel */}
      <aside
        role="dialog"
        aria-label="Shopping cart"
        aria-hidden={!isOpen}
        className={`fixed right-0 top-0 z-[120] flex h-full w-full max-w-md flex-col bg-white shadow-xl transition-transform duration-300 ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* Header */}
        <header className="border-b border-gray-200 px-6 py-5">
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={closeCart}
              aria-label="Close cart"
              className="-ml-1 flex items-center gap-2 text-gray-900"
            >
              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              <span className="font-MonaSans text-base font-bold">Zanga Shop</span>
            </button>
            <div className="relative text-gray-900">
              <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M3 3h2l.4 2M7 13h10l3-8H6.4M7 13 5.4 5M7 13l-2 4h12m-9 4a1 1 0 1 1-2 0 1 1 0 0 1 2 0Zm10 0a1 1 0 1 1-2 0 1 1 0 0 1 2 0Z" />
              </svg>
              {count > 0 ? (
                <span className="absolute -right-2 -top-2 flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-terracotta px-1 text-[0.65rem] font-bold text-white">
                  {count}
                </span>
              ) : null}
            </div>
          </div>
          <div className="mt-4">
            <h2 className="font-MonaSans text-xl font-bold text-gray-900">Your Cart</h2>
            <p className="mt-0.5 font-Montserrat text-sm text-gray-500">
              {count === 0
                ? 'No items yet'
                : `${count} item${count === 1 ? '' : 's'} ready for checkout`}
            </p>
          </div>
        </header>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
            <p className="mb-6 font-Montserrat text-gray-500">Your cart is empty.</p>
            <Link
              href={basePath}
              onClick={closeCart}
              className="rounded-full bg-terracotta px-8 py-3 font-Montserrat text-sm font-semibold text-white transition-colors hover:bg-terracotta/90"
            >
              Browse the shop
            </Link>
          </div>
        ) : (
          <>
            {/* Items */}
            <div className="flex-1 space-y-3 overflow-y-auto px-6 py-4">
              {items.map((item) => {
                const amt = amountIn(item.prices, currency)
                const available = typeof amt === 'number'
                return (
                  <div key={item.productId} className="rounded-xl border border-gray-200 p-3">
                    <div className="flex items-start gap-3">
                      <ProductThumb title={item.title} category={item.category} className="h-14 w-14" />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <Link
                            href={`${basePath}/${item.productId}`}
                            onClick={closeCart}
                            className="font-MonaSans text-sm font-semibold leading-snug text-gray-900 hover:text-terracotta"
                          >
                            {item.title}
                          </Link>
                          <button
                            type="button"
                            onClick={() => removeItem(item.productId)}
                            aria-label={`Remove ${item.title}`}
                            className="shrink-0 text-gray-300 transition-colors hover:text-terracotta"
                          >
                            <TrashIcon className="h-4 w-4" />
                          </button>
                        </div>
                        {item.category ? (
                          <p className="mt-0.5 font-Montserrat text-[0.65rem] font-semibold uppercase tracking-wider text-gray-400">
                            {item.category}
                          </p>
                        ) : null}
                        {available ? (
                          <p className="mt-1 font-MonaSans text-base font-bold text-gray-900">
                            {formatPrice(amt as number, currency)}
                          </p>
                        ) : (
                          <p className="mt-1 font-Montserrat text-sm font-semibold text-terracotta">
                            Not priced in {currency}
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="mt-3 flex items-center justify-between border-t border-gray-100 pt-2">
                      <span className="font-Montserrat text-xs text-gray-400">Quantity</span>
                      <span className="font-Montserrat text-xs font-semibold text-gray-600">
                        1 · digital
                      </span>
                    </div>
                  </div>
                )
              })}
            </div>

            {/* Footer */}
            <footer className="border-t border-gray-200 px-6 py-5">
              <div className="mb-3 flex items-center justify-between">
                <span className="font-Montserrat text-sm text-gray-500">Currency</span>
                <CurrencySelect />
              </div>

              {unavailableCount > 0 ? (
                <p className="mb-3 font-Montserrat text-xs text-terracotta">
                  {unavailableCount} item{unavailableCount === 1 ? '' : 's'} not priced in {currency} — remove{' '}
                  {unavailableCount === 1 ? 'it' : 'them'} or switch currency.
                </p>
              ) : null}

              <dl className="space-y-2 font-Montserrat text-sm">
                <div className="flex items-center justify-between">
                  <dt className="text-gray-500">Subtotal</dt>
                  <dd className="font-semibold text-gray-900">{formatPrice(subtotal, currency)}</dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-gray-500">Delivery</dt>
                  <dd className="font-semibold text-olive-dark">Free</dd>
                </div>
              </dl>

              <div className="mb-4 mt-3 flex items-center justify-between border-t border-gray-200 pt-3">
                <span className="font-MonaSans font-bold text-gray-900">Total</span>
                <span className="font-MonaSans text-xl font-bold text-terracotta">
                  {formatPrice(subtotal, currency)}
                </span>
              </div>

              {unavailableCount > 0 ? (
                <button
                  type="button"
                  disabled
                  title={`Some items aren't priced in ${currency}.`}
                  className="mb-2 w-full cursor-not-allowed rounded-xl bg-gray-300 px-6 py-3 font-Montserrat text-sm font-semibold text-white"
                >
                  Proceed to Checkout &rarr;
                </button>
              ) : (
                <Link
                  href={`${basePath}/checkout`}
                  onClick={closeCart}
                  className="mb-2 block w-full rounded-xl bg-terracotta px-6 py-3 text-center font-Montserrat text-sm font-semibold text-white transition-colors hover:bg-terracotta/90"
                >
                  Proceed to Checkout &rarr;
                </Link>
              )}
              <Link
                href={`${basePath}/cart`}
                onClick={closeCart}
                className="block w-full rounded-xl border border-terracotta px-6 py-2.5 text-center font-Montserrat text-sm font-semibold text-terracotta transition-colors hover:bg-terracotta/10"
              >
                View full cart
              </Link>
              <p className="mt-3 text-center font-Montserrat text-xs text-gray-400">
                Secure payment powered by DPO.
              </p>
            </footer>
          </>
        )}
      </aside>
    </>
  )
}

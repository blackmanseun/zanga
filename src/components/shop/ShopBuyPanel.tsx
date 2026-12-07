'use client'

import React from 'react'
import { useShop } from './ShopProvider'
import CurrencySelect from './CurrencySelect'
import { amountIn, type ShopProduct } from './shopTypes'
import { formatPrice } from './formatPrice'

/** The price + add-to-cart panel on the product detail page. */
export default function ShopBuyPanel({ product }: { product: ShopProduct }) {
  const { currency, addItem, has } = useShop()
  const price = amountIn(product.prices, currency)
  const available = typeof price === 'number'
  const inCart = has(product.id)

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
      <div className="mb-4 flex items-center justify-between">
        <span className="font-Montserrat text-sm text-gray-500">Price</span>
        <CurrencySelect />
      </div>

      <div className="mb-5">
        {available ? (
          <span className="font-MonaSans text-3xl font-bold text-gray-900">
            {formatPrice(price as number, currency)}
          </span>
        ) : (
          <span className="font-Montserrat text-gray-400">Not available in {currency}</span>
        )}
      </div>

      {inCart ? (
        <div className="rounded-full bg-olive/10 px-6 py-3 text-center font-Montserrat text-sm font-semibold text-olive-dark">
          Added to cart ✓
        </div>
      ) : (
        <button
          type="button"
          disabled={!available}
          onClick={() => addItem(product)}
          className="w-full rounded-full bg-terracotta px-6 py-3 font-Montserrat text-sm font-semibold text-white transition-colors hover:bg-terracotta/90 disabled:cursor-not-allowed disabled:bg-gray-300"
        >
          Add to cart
        </button>
      )}

      <p className="mt-4 font-Montserrat text-xs leading-relaxed text-gray-400">
        Digital download — delivered as a secure, time-limited link after a verified payment.
      </p>
    </div>
  )
}

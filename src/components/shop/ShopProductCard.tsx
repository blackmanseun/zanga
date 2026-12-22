'use client'

import React from 'react'
import Link from 'next/link'
import { useShop } from './ShopProvider'
import { amountIn, type ShopProduct } from './shopTypes'
import { formatPrice } from './formatPrice'

export default function ShopProductCard({
  product,
  hidePartnerBadge = false,
  hrefBase = '/shop',
  onOpenDetails,
}: {
  product: ShopProduct
  /** The portal shop is all partner-only, so the badge is redundant there. */
  hidePartnerBadge?: boolean
  /** Base path for the product link — '/partners/shop' keeps coaches in the portal. */
  hrefBase?: string
  /** When set, the title opens a details modal (dashboard) instead of navigating. */
  onOpenDetails?: (id: string) => void
}) {
  const { currency, addItem, has } = useShop()
  const price = amountIn(product.prices, currency)
  const inCart = has(product.id)
  const available = typeof price === 'number'
  const isPartnerOnly = product.accessLevel === 'partner-only' && !hidePartnerBadge

  // In the dashboard the whole card opens the details drawer; the Add-to-cart
  // button stops propagation so it still works independently.
  const cardClickable = Boolean(onOpenDetails)
  const open = () => onOpenDetails?.(product.id)

  return (
    <div
      className={`flex flex-col overflow-hidden rounded-xl border border-gray-100 bg-gray-50 transition-shadow hover:shadow-md ${
        cardClickable ? 'group cursor-pointer' : ''
      }`}
      {...(cardClickable
        ? {
            role: 'button',
            tabIndex: 0,
            onClick: open,
            onKeyDown: (e: React.KeyboardEvent) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                open()
              }
            },
          }
        : {})}
    >
      {product.image ? (
        <div className="relative aspect-[2/1] w-full overflow-hidden border-b border-gray-100 bg-white">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={product.image}
            alt={product.title}
            className="absolute inset-0 h-full w-full object-cover object-center"
            loading="lazy"
          />
        </div>
      ) : null}
      <div className="flex flex-1 flex-col p-7">
      <div className="mb-2 flex flex-wrap items-center gap-2">
        {product.category ? (
          <span className="rounded-full bg-terracotta/10 px-2 py-0.5 font-Montserrat text-xs font-semibold text-terracotta">
            {product.category}
          </span>
        ) : null}
        {isPartnerOnly ? (
          <span className="rounded-full bg-olive/15 px-2 py-0.5 font-Montserrat text-xs font-semibold text-olive-dark">
            Partner only
          </span>
        ) : null}
      </div>

      <h3 className="mb-2 font-MonaSans font-bold leading-snug text-gray-900">
        {cardClickable ? (
          <span className="transition-colors group-hover:text-terracotta">{product.title}</span>
        ) : (
          <Link href={`${hrefBase}/${product.id}`} className="hover:text-terracotta">
            {product.title}
          </Link>
        )}
      </h3>

      {product.excerpt ? (
        <p className="mb-5 font-Montserrat text-sm leading-relaxed text-gray-500 line-clamp-3">
          {product.excerpt}
        </p>
      ) : null}

      <div className="mt-auto flex items-center justify-between gap-3 pt-2">
        <span className="font-MonaSans font-bold text-gray-900">
          {available ? formatPrice(price as number, currency) : (
            <span className="text-sm font-normal text-gray-400">Unavailable in {currency}</span>
          )}
        </span>

        {inCart ? (
          <span className="font-Montserrat text-sm font-semibold text-olive-dark">In cart ✓</span>
        ) : (
          <button
            type="button"
            disabled={!available}
            onClick={(e) => {
              e.stopPropagation()
              addItem(product)
            }}
            className="rounded-full bg-terracotta px-4 py-2 font-Montserrat text-xs font-semibold text-white transition-colors hover:bg-terracotta/90 disabled:cursor-not-allowed disabled:bg-gray-300"
          >
            Add to cart
          </button>
        )}
      </div>
      </div>
    </div>
  )
}

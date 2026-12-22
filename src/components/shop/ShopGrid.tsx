'use client'

import React from 'react'
import ShopProductCard from './ShopProductCard'
import CurrencySelect from './CurrencySelect'
import type { ShopProduct } from './shopTypes'

export default function ShopGrid({
  products,
  hidePartnerBadge = false,
  hrefBase = '/shop',
  onOpenDetails,
}: {
  products: ShopProduct[]
  hidePartnerBadge?: boolean
  hrefBase?: string
  onOpenDetails?: (id: string) => void
}) {
  return (
    <>
      <div className="mb-8 flex items-center justify-between gap-4">
        <p className="font-Montserrat text-sm text-gray-500">
          {products.length} {products.length === 1 ? 'product' : 'products'}
        </p>
        <div className="flex items-center gap-2">
          <span className="font-Montserrat text-sm text-gray-500">Prices in</span>
          <CurrencySelect />
        </div>
      </div>

      {products.length === 0 ? (
        <div className="py-20 text-center">
          <p className="font-Montserrat text-gray-500">
            No products are available yet. Please check back soon.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((p) => (
            <ShopProductCard
              key={p.id}
              product={p}
              hidePartnerBadge={hidePartnerBadge}
              hrefBase={hrefBase}
              onOpenDetails={onOpenDetails}
            />
          ))}
        </div>
      )}
    </>
  )
}

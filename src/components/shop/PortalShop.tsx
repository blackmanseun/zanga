'use client'

import React, { useEffect, useState } from 'react'
import ShopGrid from './ShopGrid'
import PortalProductModal from './PortalProductModal'
import type { PortalProduct } from './portalShopTypes'

/**
 * The partner dashboard shop grid. Gated products open their details in a
 * slide-out drawer (keeping coaches inside the dashboard) rather than
 * navigating to a page.
 */
export default function PortalShop({ products }: { products: PortalProduct[] }) {
  const [openId, setOpenId] = useState<string | null>(null)
  // Hold the last-opened product so its details stay visible through the
  // drawer's close animation.
  const [shown, setShown] = useState<PortalProduct | null>(null)

  const isOpen = openId !== null

  useEffect(() => {
    if (openId) {
      const p = products.find((x) => x.id === openId)
      if (p) setShown(p)
    }
  }, [openId, products])

  return (
    <>
      <ShopGrid products={products} hidePartnerBadge onOpenDetails={setOpenId} />
      <PortalProductModal product={shown} isOpen={isOpen} onClose={() => setOpenId(null)} />
    </>
  )
}

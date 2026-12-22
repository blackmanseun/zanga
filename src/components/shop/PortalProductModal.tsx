'use client'

import React, { useEffect } from 'react'
import { ModalHeader } from '@/components/modal/ModalFormFields'
import LexicalContent from './LexicalContent'
import ShopBuyPanel from './ShopBuyPanel'
import type { PortalProduct } from './portalShopTypes'

/**
 * Product details shown in a slide-out drawer inside the partner dashboard (the
 * same pattern as the Book a Demo modal), so gated products don't send coaches
 * out to a separate page. Public products on the main site keep their own page.
 *
 * Always mounted so it can animate in and out; `product` holds the last-shown
 * product through the close transition.
 */
export default function PortalProductModal({
  product,
  isOpen,
  onClose,
}: {
  product: PortalProduct | null
  isOpen: boolean
  onClose: () => void
}) {
  // Lock page scroll and close on Escape while open.
  useEffect(() => {
    if (!isOpen) return
    const root = document.documentElement
    const previousOverflow = root.style.overflow
    root.style.overflow = 'hidden'
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      root.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [isOpen, onClose])

  const hasPrerequisites =
    (product?.requiredProducts.length ?? 0) > 0 || Boolean(product?.requiresNote)

  return (
    <>
      {/* Backdrop */}
      <div
        onClick={onClose}
        aria-hidden="true"
        className={`fixed inset-0 z-[100] bg-black/40 transition-opacity duration-300 ${
          isOpen ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
      />

      {/* Drawer */}
      <div
        role="dialog"
        aria-modal="true"
        aria-hidden={!isOpen}
        inert={!isOpen ? true : undefined}
        aria-label={product?.title}
        className={`fixed bottom-0 right-0 z-[101] max-h-[90vh] w-full overflow-y-auto rounded-t-2xl bg-white shadow-xl transition-transform duration-300 ease-in-out md:top-0 md:max-h-none md:w-[750px] md:rounded-none md:rounded-l-3xl ${
          isOpen ? 'translate-y-0 md:translate-x-0' : 'translate-y-full md:translate-y-0 md:translate-x-full'
        }`}
      >
        {product && (
          <div className="p-6 md:p-10">
            <ModalHeader eyebrow="Product" title={product.title} onClose={onClose} />

            {product.image ? (
              <div className="mb-6 mt-2 overflow-hidden rounded-xl border border-gray-100">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={product.image}
                  alt={product.title}
                  className="aspect-[2/1] w-full object-cover object-center"
                />
              </div>
            ) : null}

            <LexicalContent value={product.description} />

            {hasPrerequisites ? (
              <div className="mt-8 rounded-2xl border border-gray-100 bg-gray-50 p-6">
                <h3 className="font-MonaSans text-base font-bold text-gray-900">Before you buy</h3>
                <p className="mt-1 font-Montserrat text-sm text-gray-500">This product builds on:</p>
                <ul className="mt-3 space-y-2">
                  {product.requiredProducts.map((r) => (
                    <li key={r.id} className="font-Montserrat text-sm text-gray-700">
                      <span aria-hidden="true" className="mr-2 text-terracotta">
                        &bull;
                      </span>
                      <span className="font-semibold">{r.title}</span>
                    </li>
                  ))}
                  {product.requiresNote ? (
                    <li className="font-Montserrat text-sm text-gray-700">
                      <span aria-hidden="true" className="mr-2 text-terracotta">
                        &bull;
                      </span>
                      {product.requiresNote}
                    </li>
                  ) : null}
                </ul>
              </div>
            ) : null}

            <div className="mt-8">
              <ShopBuyPanel product={product} />
            </div>
          </div>
        )}
      </div>
    </>
  )
}

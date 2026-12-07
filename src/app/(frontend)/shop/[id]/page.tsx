import React from 'react'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { headers as nextHeaders } from 'next/headers'
import { getPayload } from 'payload'
import config from '@payload-config'
import LexicalContent from '@/components/shop/LexicalContent'
import ShopBuyPanel from '@/components/shop/ShopBuyPanel'
import type { PriceRow, ShopProduct } from '@/components/shop/shopTypes'

// Reads the signed-in user (partner-only products are gated), so never cache.
export const dynamic = 'force-dynamic'

type ProductDoc = {
  id: string
  title: string
  description?: unknown
  accessLevel?: string
  active?: boolean
  prices?: PriceRow[]
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const payload = await getPayload({ config })
  const doc = await payload
    .findByID({ collection: 'products', id, overrideAccess: true, depth: 0 })
    .catch(() => null)
  const title = (doc as ProductDoc | null)?.title
  return { title: title ? `${title} — Zanga Shop` : 'Shop — Zanga' }
}

export default async function ProductDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const payload = await getPayload({ config })
  const { user } = await payload.auth({ headers: await nextHeaders() })

  // overrideAccess:false + user → partner-only products 404 for non-partners.
  const doc = (await payload
    .findByID({ collection: 'products', id, overrideAccess: false, user, depth: 1 })
    .catch(() => null)) as ProductDoc | null

  if (!doc || doc.active === false) notFound()

  const product: ShopProduct = {
    id: String(doc.id),
    title: doc.title,
    accessLevel: doc.accessLevel || 'public',
    prices: Array.isArray(doc.prices) ? doc.prices : [],
  }
  const isPartnerOnly = product.accessLevel === 'partner-only'

  return (
    <section className="bg-white px-4 py-14 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl">
        <Link
          href="/shop"
          className="mb-8 inline-flex items-center gap-1.5 font-Montserrat text-sm text-gray-500 transition-colors hover:text-terracotta"
        >
          <span aria-hidden="true">&larr;</span> Back to shop
        </Link>

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-3">
          {/* Main */}
          <div className="lg:col-span-2">
            {isPartnerOnly ? (
              <span className="mb-3 inline-block rounded-full bg-olive/15 px-2 py-0.5 font-Montserrat text-xs font-semibold text-olive-dark">
                Partner only
              </span>
            ) : null}
            <h1 className="mb-6 font-MonaSans text-3xl font-bold leading-tight text-gray-900 md:text-4xl">
              {doc.title}
            </h1>
            <LexicalContent value={doc.description} />
          </div>

          {/* Buy sidebar */}
          <aside className="lg:col-span-1">
            <div className="lg:sticky lg:top-24">
              <ShopBuyPanel product={product} />
            </div>
          </aside>
        </div>
      </div>
    </section>
  )
}

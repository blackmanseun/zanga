import React from 'react'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { headers as nextHeaders } from 'next/headers'
import { getPayload } from 'payload'
import config from '@payload-config'
import LexicalContent from '@/components/shop/LexicalContent'
import ShopBuyPanel from '@/components/shop/ShopBuyPanel'
import { mediaUrl, type PriceRow, type ShopProduct } from '@/components/shop/shopTypes'

// Reads the signed-in user (partner-only products are gated), so never cache.
export const dynamic = 'force-dynamic'

type RequiredProduct = { id: string; title?: string | null }

type ProductDoc = {
  id: string
  title: string
  description?: unknown
  accessLevel?: string
  active?: boolean
  prices?: PriceRow[]
  requires?: (RequiredProduct | string)[] | null
  requiresNote?: string | null
  image?: unknown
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

  // Prerequisites: specific products (linked) and/or a free-text note.
  const requiredProducts = (Array.isArray(doc.requires) ? doc.requires : [])
    .map((r) => (typeof r === 'object' && r ? r : null))
    .filter((r): r is RequiredProduct => Boolean(r && r.title))
  const requiresNote = doc.requiresNote?.trim()
  const hasPrerequisites = requiredProducts.length > 0 || Boolean(requiresNote)

  return (
    <section className="bg-white px-4 py-14 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <Link
          href="/shop"
          className="mb-8 inline-flex items-center gap-1.5 font-Montserrat text-sm text-gray-500 transition-colors hover:text-terracotta"
        >
          <span aria-hidden="true">&larr;</span> Back to shop
        </Link>

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-3">
          {/* Main */}
          <div className="lg:col-span-2">
            {mediaUrl(doc.image) ? (
              <div className="mb-6 overflow-hidden rounded-2xl border border-gray-100">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={mediaUrl(doc.image) as string}
                  alt={doc.title}
                  className="aspect-[2/1] w-full object-cover object-center"
                />
              </div>
            ) : null}
            {isPartnerOnly ? (
              <span className="mb-3 inline-block rounded-full bg-olive/15 px-2 py-0.5 font-Montserrat text-xs font-semibold text-olive-dark">
                Partner only
              </span>
            ) : null}
            <h1 className="mb-6 font-MonaSans text-3xl font-bold leading-tight text-gray-900 md:text-4xl">
              {doc.title}
            </h1>
            <LexicalContent value={doc.description} />

            {hasPrerequisites ? (
              <div className="mt-10 rounded-2xl border border-gray-100 bg-gray-50 p-6">
                <h2 className="font-MonaSans text-lg font-bold text-gray-900">Before you buy</h2>
                <p className="mt-1 font-Montserrat text-sm text-gray-500">
                  This product builds on:
                </p>
                <ul className="mt-3 space-y-2">
                  {requiredProducts.map((r) => (
                    <li key={r.id} className="font-Montserrat text-sm text-gray-700">
                      <span aria-hidden="true" className="mr-2 text-terracotta">
                        &bull;
                      </span>
                      <Link href={`/shop/${r.id}`} className="font-semibold hover:text-terracotta hover:underline">
                        {r.title}
                      </Link>
                    </li>
                  ))}
                  {requiresNote ? (
                    <li className="font-Montserrat text-sm text-gray-700">
                      <span aria-hidden="true" className="mr-2 text-terracotta">
                        &bull;
                      </span>
                      {requiresNote}
                    </li>
                  ) : null}
                </ul>
              </div>
            ) : null}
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

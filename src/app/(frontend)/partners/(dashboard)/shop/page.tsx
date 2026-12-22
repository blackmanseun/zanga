import React from 'react'
import Link from 'next/link'
import { getDashboardPartner } from '@/partners/dashboardData'
import CartButton from '@/components/shop/CartButton'
import PortalShop from '@/components/shop/PortalShop'
import { richTextExcerpt } from '@/components/shop/richTextExcerpt'
import { mediaUrl, type PriceRow } from '@/components/shop/shopTypes'
import type { PortalProduct } from '@/components/shop/portalShopTypes'

export const metadata = { title: 'Shop — Partner dashboard' }
export const dynamic = 'force-dynamic'

type RequiredProduct = { id: string; title?: string | null }

type ProductDoc = {
  id: string
  title: string
  cardLine?: string | null
  description?: unknown
  accessLevel?: string
  category?: string
  prices?: PriceRow[]
  requires?: (RequiredProduct | string)[] | null
  requiresNote?: string | null
  image?: unknown
}

export default async function PartnerShopPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>
}) {
  const { category: activeCategory } = await searchParams
  const { payload, user, partner } = await getDashboardPartner()
  const entitled = partner.status === 'approved'

  // Only partner-only products appear in the portal shop. Public products are sold
  // through the main website shop, where delivery/fulfilment differs — showing them
  // here would confuse coaches, so they're excluded.
  const result = await payload
    .find({
      collection: 'products',
      overrideAccess: false,
      user,
      where: {
        and: [{ active: { equals: true } }, { accessLevel: { equals: 'partner-only' } }],
      },
      // depth 1 so each product's prerequisite links resolve for the details modal.
      depth: 1,
      limit: 200,
      sort: '-createdAt',
    })
    .catch(() => ({ docs: [] as unknown[] }))

  const allProducts: PortalProduct[] = (result.docs as unknown[] as ProductDoc[]).map((p) => ({
    id: String(p.id),
    title: p.title,
    // Prefer the client's ~15-word card line; fall back to the rich-text excerpt.
    excerpt: p.cardLine?.trim() || richTextExcerpt(p.description),
    accessLevel: p.accessLevel || 'public',
    category: p.category || null,
    prices: Array.isArray(p.prices) ? p.prices : [],
    image: mediaUrl(p.image),
    description: p.description,
    requiredProducts: (Array.isArray(p.requires) ? p.requires : [])
      .map((r) => (typeof r === 'object' && r ? r : null))
      .filter((r): r is RequiredProduct => Boolean(r && r.title))
      .map((r) => ({ id: String(r.id), title: r.title as string })),
    requiresNote: p.requiresNote ?? null,
  }))

  // Categories present on the visible products, for the filter chips.
  const categories = Array.from(
    new Set(allProducts.map((p) => p.category).filter((c): c is string => Boolean(c))),
  ).sort((a, b) => a.localeCompare(b))

  // Only filter when the active category actually exists (ignore stale/bad params).
  const filterActive = activeCategory ? categories.includes(activeCategory) : false
  const products = filterActive
    ? allProducts.filter((p) => p.category === activeCategory)
    : allProducts

  return (
    <div>
      <div className="mb-6 flex items-start justify-between gap-4">
        <div>
          <h2 className="font-MonaSans text-2xl font-bold text-gray-800">Shop</h2>
          <p className="mt-1 font-Montserrat text-sm text-gray-500">
            Tools and assessments available to you.
          </p>
        </div>
        <CartButton className="shrink-0" />
      </div>

      {!entitled ? (
        <div className="rounded-2xl border border-dashed border-gray-200 bg-white p-8 text-center">
          <p className="mx-auto max-w-md font-Montserrat text-sm text-gray-500">
            The shop opens up once your partner access is approved. We’ll email you when you’re
            approved — your catalogue and pricing will appear here.
          </p>
        </div>
      ) : (
        <>
          {categories.length > 0 ? (
            <div className="mb-8 flex flex-wrap gap-2">
              <CategoryChip label="All" href="/partners/shop" active={!filterActive} />
              {categories.map((c) => (
                <CategoryChip
                  key={c}
                  label={c}
                  href={`/partners/shop?category=${encodeURIComponent(c)}`}
                  active={filterActive && activeCategory === c}
                />
              ))}
            </div>
          ) : null}

          <PortalShop products={products} />
        </>
      )}
    </div>
  )
}

function CategoryChip({ label, href, active }: { label: string; href: string; active: boolean }) {
  return (
    <Link
      href={href}
      scroll={false}
      className={`rounded-full border px-4 py-1.5 font-Montserrat text-sm font-medium transition-colors ${
        active
          ? 'border-terracotta bg-terracotta text-white'
          : 'border-gray-200 bg-white text-gray-600 hover:border-terracotta hover:text-terracotta'
      }`}
    >
      {label}
    </Link>
  )
}

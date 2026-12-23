import React from 'react'
import Link from 'next/link'
import { getPayload } from 'payload'
import config from '@payload-config'
import ShopHero from '@/components/shop/ShopHero'
import ShopGrid from '@/components/shop/ShopGrid'
import ShopCta from '@/components/shop/ShopCta'
import { richTextExcerpt } from '@/components/shop/richTextExcerpt'
import { mediaUrl, type PriceRow, type ShopProduct } from '@/components/shop/shopTypes'

export const metadata = { title: 'Shop — Zanga' }
export const dynamic = 'force-dynamic'

type ProductDoc = {
  id: string
  title: string
  cardLine?: string | null
  description?: unknown
  accessLevel?: string
  category?: string
  prices?: PriceRow[]
  image?: unknown
}

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>
}) {
  const { category: activeCategory } = await searchParams
  const payload = await getPayload({ config })

  // The public shop shows only public, active products. Partner-only products
  // live exclusively in the partner dashboard (/partners/shop), so they are
  // never surfaced here — not even to a signed-in partner.
  const result = await payload
    .find({
      collection: 'products',
      overrideAccess: true,
      where: {
        and: [{ active: { equals: true } }, { accessLevel: { equals: 'public' } }],
      },
      // depth 1 so each product's cover image upload resolves to a URL.
      depth: 1,
      limit: 200,
      sort: '-createdAt',
    })
    .catch(() => ({ docs: [] as unknown[] }))

  const allProducts: ShopProduct[] = (result.docs as unknown[] as ProductDoc[]).map((p) => ({
    id: String(p.id),
    title: p.title,
    // Prefer the client's ~15-word card line; fall back to the rich-text excerpt.
    excerpt: p.cardLine?.trim() || richTextExcerpt(p.description),
    accessLevel: p.accessLevel || 'public',
    category: p.category || null,
    prices: Array.isArray(p.prices) ? p.prices : [],
    image: mediaUrl(p.image),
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
    <>
      <ShopHero />

      {/* Products */}
      <section id="products" className="scroll-mt-24 bg-white px-4 py-16">
        <div className="mx-auto max-w-7xl">
          {categories.length > 0 ? (
            <div className="mb-10 flex flex-wrap gap-2">
              <CategoryChip label="All" href="/shop" active={!filterActive} />
              {categories.map((c) => (
                <CategoryChip
                  key={c}
                  label={c}
                  href={`/shop?category=${encodeURIComponent(c)}`}
                  active={filterActive && activeCategory === c}
                />
              ))}
            </div>
          ) : null}

          <ShopGrid products={products} />
        </div>
      </section>

      {/* CTA */}
      <ShopCta />
    </>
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

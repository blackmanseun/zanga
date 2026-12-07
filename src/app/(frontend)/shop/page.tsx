import React from 'react'
import Link from 'next/link'
import { headers as nextHeaders } from 'next/headers'
import { getPayload } from 'payload'
import config from '@payload-config'
import ShopHero from '@/components/shop/ShopHero'
import ShopGrid from '@/components/shop/ShopGrid'
import ShopCta from '@/components/shop/ShopCta'
import { richTextExcerpt } from '@/components/shop/richTextExcerpt'
import type { PriceRow, ShopProduct } from '@/components/shop/shopTypes'

export const metadata = { title: 'Shop — Zanga' }
// Reads the signed-in user (to reveal partner-only products), so never cache.
export const dynamic = 'force-dynamic'

type ProductDoc = {
  id: string
  title: string
  description?: unknown
  accessLevel?: string
  category?: string
  prices?: PriceRow[]
}

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>
}) {
  const { category: activeCategory } = await searchParams
  const payload = await getPayload({ config })
  const { user } = await payload.auth({ headers: await nextHeaders() })

  // Access control gates partner-only products; only active ones are listed.
  const result = await payload
    .find({
      collection: 'products',
      overrideAccess: false,
      user,
      where: { active: { equals: true } },
      depth: 0,
      limit: 200,
      sort: '-createdAt',
    })
    .catch(() => ({ docs: [] as unknown[] }))

  const allProducts: ShopProduct[] = (result.docs as unknown[] as ProductDoc[]).map((p) => ({
    id: String(p.id),
    title: p.title,
    excerpt: richTextExcerpt(p.description),
    accessLevel: p.accessLevel || 'public',
    category: p.category || null,
    prices: Array.isArray(p.prices) ? p.prices : [],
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

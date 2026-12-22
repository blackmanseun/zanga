import React from 'react'
import Link from 'next/link'
import { headers as nextHeaders } from 'next/headers'
import { getPayload } from 'payload'
import config from '@payload-config'
import ShopHero from '@/components/shop/ShopHero'
import ShopGrid from '@/components/shop/ShopGrid'
import ShopCta from '@/components/shop/ShopCta'
import { richTextExcerpt } from '@/components/shop/richTextExcerpt'
import { mediaUrl, type PriceRow, type ShopProduct } from '@/components/shop/shopTypes'

export const metadata = { title: 'Shop — Zanga' }
// Reads the signed-in user (to reveal partner-only products), so never cache.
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

type AuthedUser = { id: string; collection?: string; status?: string } | null

function isEntitled(user: AuthedUser): boolean {
  if (!user) return false
  if (user.collection === 'users') return true
  if (user.collection === 'partners') return user.status === 'approved'
  return false
}

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>
}) {
  const { category: activeCategory } = await searchParams
  const payload = await getPayload({ config })
  const { user } = await payload.auth({ headers: await nextHeaders() })
  const entitled = isEntitled(user as AuthedUser)

  // Access control gates partner-only products; only active ones are listed.
  const result = await payload
    .find({
      collection: 'products',
      overrideAccess: false,
      user,
      where: { active: { equals: true } },
      // depth 1 so each product's cover image upload resolves to a URL.
      depth: 1,
      limit: 200,
      sort: '-createdAt',
    })
    .catch(() => ({ docs: [] as unknown[] }))

  // How many active products exist in total (ignoring visibility), so we can tell
  // "nothing published yet" apart from "hidden because you're not a partner".
  const totalActive = await payload
    .find({
      collection: 'products',
      overrideAccess: true,
      where: { active: { equals: true } },
      depth: 0,
      limit: 1,
    })
    .then((r) => r.totalDocs)
    .catch(() => 0)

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

  // Products exist but none are visible to this viewer because they're partner-only.
  const partnerGate = products.length === 0 && !entitled && totalActive > 0

  return (
    <>
      <ShopHero />

      {/* Products */}
      <section id="products" className="scroll-mt-24 bg-white px-4 py-16">
        <div className="mx-auto max-w-7xl">
          {partnerGate ? (
            <PartnerGate />
          ) : (
            <>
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
            </>
          )}
        </div>
      </section>

      {/* CTA */}
      <ShopCta />
    </>
  )
}

function PartnerGate() {
  return (
    <div className="mx-auto max-w-2xl rounded-3xl border border-gray-100 bg-gray-50 px-6 py-16 text-center">
      <h2 className="font-MonaSans text-2xl font-bold text-gray-900 md:text-3xl">
        Partner access required
      </h2>
      <p className="mx-auto mt-3 max-w-md font-Montserrat text-gray-500">
        The Zanga shop is available to approved partners. Sign in to view the catalogue and pricing,
        or apply to become a partner.
      </p>
      <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
        <Link
          href="/partners/login"
          className="rounded-full bg-terracotta px-8 py-3 font-Montserrat text-sm font-semibold text-white transition-opacity hover:opacity-90"
        >
          Partner sign in
        </Link>
        <Link
          href="/partners/become-a-partner"
          className="rounded-full border border-gray-300 px-8 py-3 font-Montserrat text-sm font-semibold text-gray-700 transition-colors hover:border-terracotta hover:text-terracotta"
        >
          Become a partner
        </Link>
      </div>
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

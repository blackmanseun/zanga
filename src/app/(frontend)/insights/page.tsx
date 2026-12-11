import React from 'react'
import Link from 'next/link'
import { headers as nextHeaders } from 'next/headers'
import { getPayload } from 'payload'
import config from '@payload-config'
import InsightsHero from '@/components/insights/InsightsHero'
import InsightsCta from '@/components/insights/InsightsCta'
import InsightCard, { type InsightDoc } from '@/components/insights/InsightCard'

export const metadata = { title: 'Insights — Zanga' }
export const dynamic = 'force-dynamic'

type AuthedUser = { id: string; collection?: string; status?: string } | null

function isEntitled(user: AuthedUser): boolean {
  if (!user) return false
  if (user.collection === 'users') return true
  if (user.collection === 'partners') return user.status === 'approved'
  return false
}

export default async function InsightsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>
}) {
  const { category: activeCategory } = await searchParams

  const payload = await getPayload({ config })
  // Insights are public; overrideAccess lets us read the file metadata for the
  // type badge server-side without exposing anything (every insight is public).
  const { user } = await payload.auth({ headers: await nextHeaders() })
  const entitled = isEntitled(user as AuthedUser)

  const result = await payload
    .find({ collection: 'insights', overrideAccess: true, depth: 1, limit: 200, sort: '-publishedDate' })
    .catch(() => ({ docs: [] as unknown[] }))

  const all = (result.docs as unknown[] as InsightDoc[])
    .map((i) => ({ ...i, id: String(i.id) }))
    .filter((i) => i.published !== false)

  const categories = Array.from(
    new Set(all.map((i) => (i.category || '').trim()).filter(Boolean)),
  ).sort((a, b) => a.localeCompare(b))

  const filterActive = activeCategory ? categories.includes(activeCategory) : false
  const visible = filterActive
    ? all.filter((i) => (i.category || '').trim() === activeCategory)
    : all

  return (
    <>
      <InsightsHero />

      {/* Insights grid */}
      <section id="insights" className="scroll-mt-24 py-16 px-4 bg-white">
        {categories.length > 0 ? (
          <div className="mx-auto mb-10 max-w-7xl flex flex-wrap gap-2">
            <CategoryChip label="All" href="/insights" active={!filterActive} />
            {categories.map((c) => (
              <CategoryChip
                key={c}
                label={c}
                href={`/insights?category=${encodeURIComponent(c)}`}
                active={filterActive && activeCategory === c}
              />
            ))}
          </div>
        ) : null}

        <div className="max-w-7xl mx-auto">
          {visible.length === 0 ? (
            <p className="text-center text-gray-500 font-Montserrat py-12">
              No insights published yet. Check back soon.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
              {visible.map((insight) => (
                <InsightCard key={insight.id} insight={insight} entitled={entitled} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* CTA */}
      <InsightsCta />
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

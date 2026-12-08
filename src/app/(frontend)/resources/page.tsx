import React from 'react'
import Link from 'next/link'
import { headers as nextHeaders } from 'next/headers'
import { getPayload } from 'payload'
import config from '@payload-config'
import ResourcesHero from '@/components/resources/ResourcesHero'
import ResourcesCta from '@/components/resources/ResourcesCta'
import ResourcePlaceholders from '@/components/resources/ResourcePlaceholders'
import ResourceCard, { type ResourceDoc } from '@/components/resources/ResourceCard'

export const metadata = { title: 'Resources — Zanga' }
// Reads the signed-in user (to reveal partner-only resources), so never cache.
export const dynamic = 'force-dynamic'

export default async function ResourcesPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>
}) {
  const { category: activeCategory } = await searchParams

  const payload = await getPayload({ config })
  const { user } = await payload.auth({ headers: await nextHeaders() })

  // Access control does the gating: public resources for everyone, partner-only
  // ones only for approved partners / admins (never returned to anyone else).
  const result = await payload
    .find({
      collection: 'resources',
      overrideAccess: false,
      user,
      depth: 1,
      limit: 200,
      sort: '-createdAt',
    })
    .catch(() => ({ docs: [] as unknown[] }))

  const all = (result.docs as unknown[] as ResourceDoc[]).map((r) => ({
    ...r,
    id: String(r.id),
  }))

  // Category chips with counts, derived from what this viewer can actually see.
  const counts = new Map<string, number>()
  for (const r of all) {
    const c = (r.category || '').trim()
    if (c) counts.set(c, (counts.get(c) || 0) + 1)
  }
  const categories = [...counts.entries()].sort((a, b) => a[0].localeCompare(b[0]))

  const visible = activeCategory
    ? all.filter((r) => (r.category || '').trim() === activeCategory)
    : all

  return (
    <>
      {/* Hero */}
      <ResourcesHero />

      {/* Category filter */}
      {categories.length > 0 && (
        <section className="border-b border-gray-200 bg-white sticky top-16 z-40">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex gap-6 overflow-x-auto py-4">
              <Link
                href="/resources"
                className={`whitespace-nowrap text-sm font-semibold pb-1 border-b-2 font-Montserrat transition-colors flex items-center gap-1.5 ${
                  !activeCategory
                    ? 'border-highlight text-highlight'
                    : 'border-transparent text-gray-500 hover:text-gray-900'
                }`}
              >
                All Resources
                <span className="text-xs font-normal bg-gray-100 text-gray-500 px-1.5 py-0.5 rounded-full">
                  {all.length}
                </span>
              </Link>
              {categories.map(([cat, count]) => (
                <Link
                  key={cat}
                  href={`/resources?category=${encodeURIComponent(cat)}`}
                  className={`whitespace-nowrap text-sm font-semibold pb-1 border-b-2 font-Montserrat transition-colors flex items-center gap-1.5 ${
                    activeCategory === cat
                      ? 'border-highlight text-highlight'
                      : 'border-transparent text-gray-500 hover:text-gray-900'
                  }`}
                >
                  {cat}
                  <span className="text-xs font-normal bg-gray-100 text-gray-500 px-1.5 py-0.5 rounded-full">
                    {count}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Resources grid */}
      <section id="resources" className="scroll-mt-24 py-16 px-4 bg-white">
        <div className="max-w-7xl mx-auto">
          {visible.length === 0 ? (
            <ResourcePlaceholders />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
              {visible.map((r) => (
                <ResourceCard key={r.id} resource={r} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* CTA */}
      <ResourcesCta />
    </>
  )
}

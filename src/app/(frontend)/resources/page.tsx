import React from 'react'
import Link from 'next/link'
import { headers as nextHeaders } from 'next/headers'
import { getPayload } from 'payload'
import config from '@payload-config'
import ResourcesHero from '@/components/resources/ResourcesHero'
import ResourcesCta from '@/components/resources/ResourcesCta'
import ResourcesSignInGate from '@/components/resources/ResourcesSignInGate'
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

  // Categories present on what this viewer can actually see, for the filter chips.
  const categories = Array.from(
    new Set(all.map((r) => (r.category || '').trim()).filter(Boolean)),
  ).sort((a, b) => a.localeCompare(b))

  // Only filter when the active category actually exists (ignore stale/bad params).
  const filterActive = activeCategory ? categories.includes(activeCategory) : false
  const visible = filterActive
    ? all.filter((r) => (r.category || '').trim() === activeCategory)
    : all

  return (
    <>
      {/* Hero */}
      <ResourcesHero />

      {/* Resources grid */}
      <section id="resources" className="scroll-mt-24 py-16 px-4 bg-white">
        {categories.length > 0 ? (
          <div className="mx-auto mb-10 max-w-7xl flex flex-wrap gap-2">
            <CategoryChip label="All" href="/resources" active={!filterActive} />
            {categories.map((c) => (
              <CategoryChip
                key={c}
                label={c}
                href={`/resources?category=${encodeURIComponent(c)}`}
                active={filterActive && activeCategory === c}
              />
            ))}
          </div>
        ) : null}

        <div className="max-w-7xl mx-auto">
          {visible.length === 0 ? (
            // The whole library is partner-only. A logged-out visitor sees the
            // sign-in gate; a signed-in viewer with nothing visible (e.g. a
            // partner awaiting approval) sees a plain empty state.
            user ? (
              <p className="mx-auto max-w-md py-10 text-center font-Montserrat text-sm leading-relaxed text-gray-500">
                {filterActive
                  ? 'No resources in this category yet.'
                  : 'No resources are available for your account yet. Once your partner access is approved, they’ll appear here.'}
              </p>
            ) : (
              <ResourcesSignInGate />
            )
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

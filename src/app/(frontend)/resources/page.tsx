import React from 'react'
import Link from 'next/link'
import { getPayload } from 'payload'
import config from '@payload-config'
import ResourcesHero from '@/components/resources/ResourcesHero'
import ResourcesCta from '@/components/resources/ResourcesCta'
import ResourceCard, { type ResourceDoc } from '@/components/resources/ResourceCard'

export const metadata = { title: 'Resources — Zanga' }
export const dynamic = 'force-dynamic'

export default async function ResourcesPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>
}) {
  const { category: activeCategory } = await searchParams

  const payload = await getPayload({ config })

  // The public resource library shows only public resources. Partner-only
  // resources live exclusively in the partner dashboard, so they are never
  // surfaced here — not even to a signed-in partner.
  const result = await payload
    .find({
      collection: 'resources',
      overrideAccess: true,
      where: { accessLevel: { equals: 'public' } },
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
            filterActive ? (
              <p className="mx-auto max-w-md py-10 text-center font-Montserrat text-sm leading-relaxed text-gray-500">
                No resources in this category yet.
              </p>
            ) : (
              <div className="mx-auto max-w-xl rounded-3xl border border-gray-100 bg-gray-50 px-6 py-16 text-center">
                <h2 className="font-MonaSans text-2xl font-bold text-gray-900 md:text-3xl">
                  Looking for partner resources?
                </h2>
                <p className="mx-auto mt-3 max-w-md font-Montserrat text-gray-500">
                  Sales materials, templates and enablement content are housed in the partner
                  dashboard. Sign in to access the full library, or apply to become a partner.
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

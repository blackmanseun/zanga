import React from 'react'
import Link from 'next/link'
import { getDashboardPartner } from '@/partners/dashboardData'
import ResourceCard, { type ResourceDoc } from '@/components/resources/ResourceCard'

export const metadata = { title: 'Resources — Partner dashboard' }
export const dynamic = 'force-dynamic'

export default async function PartnerResourcesPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>
}) {
  const { category: activeCategory } = await searchParams
  const { payload, user } = await getDashboardPartner()

  // Access control does the gating: public resources for everyone, partner-only
  // ones only for approved partners / admins.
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
    <div>
      <div className="mb-6">
        <h2 className="font-MonaSans text-2xl font-bold text-gray-800">Partner resources</h2>
        <p className="mt-1 font-Montserrat text-sm text-gray-500">
          Guides, templates and sales materials available to you.
        </p>
      </div>

      {categories.length > 0 ? (
        <div className="mb-8 flex flex-wrap gap-2">
          <CategoryChip label="All" href="/partners/resources" active={!filterActive} />
          {categories.map((c) => (
            <CategoryChip
              key={c}
              label={c}
              href={`/partners/resources?category=${encodeURIComponent(c)}`}
              active={filterActive && activeCategory === c}
            />
          ))}
        </div>
      ) : null}

      {visible.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-gray-200 bg-white p-8 text-center">
          <p className="mx-auto max-w-md font-Montserrat text-sm text-gray-500">
            {filterActive
              ? 'No resources in this category yet.'
              : 'No resources are available for your account yet. Once your partner access is approved, they’ll appear here.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-7 md:grid-cols-2">
          {visible.map((r) => (
            <ResourceCard key={r.id} resource={r} />
          ))}
        </div>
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

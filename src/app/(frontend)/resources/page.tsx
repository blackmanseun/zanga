import React from 'react'
import Link from 'next/link'
import { headers as nextHeaders } from 'next/headers'
import { getPayload } from 'payload'
import config from '@payload-config'
import BoldZanga from '@/components/ui/BoldZanga'

export const metadata = { title: 'Resources — Zanga' }
// Reads the signed-in user (to reveal partner-only resources), so never cache.
export const dynamic = 'force-dynamic'

type ResourceDoc = {
  id: string
  title: string
  description?: string | null
  accessLevel?: 'public' | 'partner-only' | string
  category?: string | null
  publishedAt?: string | null
  file?: unknown
}

const iconFor = (category?: string | null) => {
  const c = (category || '').toLowerCase()
  if (/toolkit|template|playbook|workbook/.test(c)) return '🛠️'
  if (/webinar|video|recording/.test(c)) return '🎥'
  if (/case study|case-study/.test(c)) return '📁'
  if (/report|data/.test(c)) return '📊'
  return '📄'
}

const formatDate = (value?: string | null) => {
  if (!value) return null
  try {
    return new Date(value).toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    })
  } catch {
    return null
  }
}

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
      <section className="bg-primary text-white py-24 px-4">
        <div className="max-w-7xl mx-auto">
          <span className="text-highlight text-sm uppercase tracking-widest font-Montserrat font-semibold">
            Resources
          </span>
          <h1 className="text-4xl md:text-6xl font-bold mt-4 mb-6 font-MonaSans leading-tight max-w-3xl">
            Tools and knowledge for African leaders
          </h1>
          <p className="text-gray-300 text-lg max-w-2xl font-Montserrat leading-relaxed">
            Download whitepapers, case studies, toolkits, and more — free for leaders and HR
            professionals committed to building stronger organisations.
          </p>
        </div>
      </section>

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
      <section className="py-16 px-4 bg-white">
        <div className="max-w-7xl mx-auto">
          {visible.length === 0 ? (
            <div className="text-center py-20">
              <p className="text-gray-500 font-Montserrat">
                No resources are available{activeCategory ? ' in this category' : ''} yet. Please
                check back soon.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
              {visible.map((r) => {
                const date = formatDate(r.publishedAt)
                const isPartnerOnly = r.accessLevel === 'partner-only'
                return (
                  <div
                    key={r.id}
                    className="flex gap-5 p-7 bg-gray-50 rounded-xl border border-gray-100 hover:shadow-md transition-shadow"
                  >
                    <div className="text-4xl shrink-0">{iconFor(r.category)}</div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        {r.category ? (
                          <span className="text-highlight text-xs font-semibold uppercase tracking-wider font-Montserrat">
                            {r.category}
                          </span>
                        ) : null}
                        {isPartnerOnly ? (
                          <span className="bg-olive/15 text-olive-dark text-xs font-semibold px-2 py-0.5 rounded-full font-Montserrat">
                            Partner only
                          </span>
                        ) : null}
                      </div>
                      <h3 className="text-gray-900 font-bold mb-2 font-MonaSans leading-snug">
                        {r.title}
                      </h3>
                      {r.description ? (
                        <p className="text-gray-500 text-sm leading-relaxed mb-4 font-Montserrat">
                          <BoldZanga text={r.description} />
                        </p>
                      ) : null}
                      <div className="flex items-center justify-between gap-3">
                        <a
                          href={`/resources/${r.id}/download`}
                          className="text-highlight text-sm font-semibold hover:underline font-Montserrat"
                        >
                          Download →
                        </a>
                        {date ? (
                          <span className="text-gray-400 text-xs font-Montserrat">{date}</span>
                        ) : null}
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 px-4 bg-secondary text-white text-center">
        <div className="max-w-3xl mx-auto">
          <span className="text-highlight text-sm uppercase tracking-widest font-Montserrat font-semibold">
            Can't find what you need?
          </span>
          <h2 className="text-3xl font-bold mt-3 mb-4 font-MonaSans">
            Talk to a <strong>Zanga</strong> Advisor
          </h2>
          <p className="text-gray-400 mb-8 font-Montserrat">
            Our team can point you to the right resources or create bespoke content for your
            organisation's specific needs.
          </p>
          <Link
            href="/contact"
            className="bg-highlight text-white px-8 py-4 rounded-md font-bold hover:bg-highlight/85 transition-colors font-Montserrat inline-block"
          >
            Get in Touch
          </Link>
        </div>
      </section>
    </>
  )
}

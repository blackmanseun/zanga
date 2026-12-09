import React from 'react'
import Link from 'next/link'
import { getPayload } from 'payload'
import config from '@payload-config'
import BoldZanga from '@/components/ui/BoldZanga'

export const metadata = { title: 'Insights — Zanga' }
export const dynamic = 'force-dynamic'

type InsightDoc = {
  id: string
  title: string
  excerpt?: string | null
  category?: string | null
  author?: string | null
  publishedDate?: string | null
  file?: { filename?: string | null; mimeType?: string | null } | string | null
}

const fileKind = (file: InsightDoc['file']): { icon: string; label: string } => {
  const name =
    typeof file === 'object' && file ? (file.filename || '') : ''
  const mime = typeof file === 'object' && file ? (file.mimeType || '') : ''
  if (/\.pptx?$/i.test(name) || /presentation|powerpoint/i.test(mime)) return { icon: '📑', label: 'Slides' }
  if (/\.pdf$/i.test(name) || /pdf/i.test(mime)) return { icon: '📄', label: 'PDF' }
  if (/\.docx?$/i.test(name) || /word|document/i.test(mime)) return { icon: '📝', label: 'Doc' }
  return { icon: '📄', label: 'Document' }
}

const formatDate = (value?: string | null) => {
  if (!value) return null
  try {
    return new Date(value).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })
  } catch {
    return null
  }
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
  const result = await payload
    .find({ collection: 'insights', overrideAccess: true, depth: 1, limit: 200, sort: '-publishedDate' })
    .catch(() => ({ docs: [] as unknown[] }))

  const all = (result.docs as unknown[] as InsightDoc[]).map((i) => ({ ...i, id: String(i.id) }))

  const categories = Array.from(
    new Set(all.map((i) => (i.category || '').trim()).filter(Boolean)),
  ).sort((a, b) => a.localeCompare(b))

  const filterActive = activeCategory ? categories.includes(activeCategory) : false
  const visible = filterActive
    ? all.filter((i) => (i.category || '').trim() === activeCategory)
    : all

  return (
    <>
      {/* Hero */}
      <section className="bg-primary text-white py-24 px-4">
        <div className="max-w-7xl mx-auto">
          <span className="text-highlight text-sm uppercase tracking-widest font-Montserrat font-semibold">
            Insights
          </span>
          <h1 className="text-4xl md:text-6xl font-bold mt-4 mb-6 font-MonaSans leading-tight max-w-3xl">
            Thinking that moves the needle
          </h1>
          <p className="text-gray-300 text-lg max-w-2xl font-Montserrat leading-relaxed">
            Research, perspectives, and practical knowledge from <strong>Zanga</strong>&apos;s coaches, data
            team, and leadership experts across Africa.
          </p>
        </div>
      </section>

      {/* Category filter (only when categories exist) */}
      {categories.length > 0 ? (
        <section className="bg-white px-4 pt-10 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl flex flex-wrap gap-2">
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
        </section>
      ) : null}

      {/* Articles */}
      <section className="py-16 px-4 bg-white">
        <div className="max-w-7xl mx-auto">
          {visible.length === 0 ? (
            <p className="text-center text-gray-500 font-Montserrat py-12">
              No insights published yet. Check back soon.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {visible.map((insight) => {
                const kind = fileKind(insight.file)
                const date = formatDate(insight.publishedDate)
                return (
                  <article
                    key={insight.id}
                    className="bg-white rounded-xl border border-gray-100 overflow-hidden hover:shadow-md transition-shadow flex flex-col"
                  >
                    <div className="bg-secondary h-44 flex items-center justify-center">
                      <span className="text-4xl" aria-hidden>
                        {kind.icon}
                      </span>
                    </div>
                    <div className="p-6 flex flex-col flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        {insight.category ? (
                          <span className="text-highlight text-xs font-semibold uppercase tracking-wider font-Montserrat">
                            {insight.category}
                          </span>
                        ) : null}
                        <span className="bg-gray-100 text-gray-500 text-xs font-semibold px-2 py-0.5 rounded-full font-Montserrat">
                          {kind.label}
                        </span>
                      </div>
                      <h3 className="text-gray-900 font-bold mb-3 font-MonaSans leading-snug line-clamp-2">
                        {insight.title}
                      </h3>
                      {insight.excerpt ? (
                        <p className="text-gray-500 text-sm leading-relaxed mb-5 font-Montserrat line-clamp-3">
                          <BoldZanga text={insight.excerpt} />
                        </p>
                      ) : null}
                      <div className="mt-auto flex items-center justify-between gap-3">
                        <a
                          href={`/insights/${insight.id}/download`}
                          className="text-highlight text-sm font-semibold hover:underline font-Montserrat"
                        >
                          Download →
                        </a>
                        <div className="flex items-center gap-2 text-xs text-gray-400 font-Montserrat">
                          {insight.author ? <span>{insight.author}</span> : null}
                          {insight.author && date ? <span>·</span> : null}
                          {date ? <span>{date}</span> : null}
                        </div>
                      </div>
                    </div>
                  </article>
                )
              })}
            </div>
          )}
        </div>
      </section>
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

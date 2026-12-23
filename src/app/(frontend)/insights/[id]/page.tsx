import React from 'react'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { headers as nextHeaders } from 'next/headers'
import { getPayload } from 'payload'
import config from '@payload-config'
import BoldZanga from '@/components/ui/BoldZanga'
import InsightLeadForm from '@/components/insights/InsightLeadForm'
import ContinueReading from '@/components/insights/ContinueReading'
import { mediaUrl } from '@/components/shop/shopTypes'

export const dynamic = 'force-dynamic'

type MediaRef = { filename?: string | null; mimeType?: string | null } | string | null | undefined

type InsightDoc = {
  id: string
  title: string
  excerpt?: string | null
  description?: string | null
  category?: string | null
  accessLevel?: string | null
  image?: unknown
  sharing?: string | null
  author?: string | null
  publishedDate?: string | null
  published?: boolean | null
  leadGated?: boolean | null
  file?: MediaRef
  buttonLabel?: string | null
  secondaryFile?: MediaRef
  secondaryButtonLabel?: string | null
}

type AuthedUser = { id: string; collection?: string; status?: string } | null

function isEntitled(user: AuthedUser): boolean {
  if (!user) return false
  if (user.collection === 'users') return true
  if (user.collection === 'partners') return user.status === 'approved'
  return false
}

const fileLabel = (file: MediaRef): string => {
  const name = typeof file === 'object' && file ? file.filename || '' : ''
  const mime = typeof file === 'object' && file ? file.mimeType || '' : ''
  if (/\.pptx?$/i.test(name) || /presentation|powerpoint/i.test(mime)) return 'Slides'
  if (/\.pdf$/i.test(name) || /pdf/i.test(mime)) return 'PDF'
  if (/\.docx?$/i.test(name) || /word|document/i.test(mime)) return 'Doc'
  return 'Document'
}

const formatDate = (value?: string | null) => {
  if (!value) return null
  try {
    return new Date(value).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })
  } catch {
    return null
  }
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const payload = await getPayload({ config })
  try {
    const doc = (await payload.findByID({ collection: 'insights', id, depth: 0, overrideAccess: true })) as unknown as InsightDoc
    return { title: `${doc.title} — Zanga Insights` }
  } catch {
    return { title: 'Insight — Zanga' }
  }
}

export default async function InsightDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const payload = await getPayload({ config })

  let insight: InsightDoc | null = null
  try {
    insight = (await payload.findByID({ collection: 'insights', id, depth: 1, overrideAccess: true })) as unknown as InsightDoc
  } catch {
    insight = null
  }
  // Partner-only insights live exclusively in the partner dashboard, so they
  // 404 on the public site for everyone — including a signed-in partner.
  if (!insight || insight.published === false || insight.accessLevel === 'partner-only') notFound()

  const { user } = await payload.auth({ headers: await nextHeaders() })
  const entitled = isEntitled(user as AuthedUser)
  const leadGated = Boolean(insight.leadGated)
  // Admins/approved partners bypass the lead-capture gate; everyone else fills
  // the short email form before a lead-gated insight unlocks.
  const showLeadForm = leadGated && !entitled

  const date = formatDate(insight.publishedDate)
  const coverUrl = mediaUrl(insight.image)
  const paragraphs = (insight.description || '')
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean)

  const hasSecondary = !!insight.secondaryFile

  return (
    <section className="bg-white px-4 py-14 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <Link
          href="/insights"
          className="mb-8 inline-flex items-center gap-1.5 font-Montserrat text-sm text-gray-500 transition-colors hover:text-terracotta"
        >
          <span aria-hidden="true">&larr;</span> Back to insights
        </Link>

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-3">
          {/* Main */}
          <div className="lg:col-span-2">
            {coverUrl ? (
              <div className="mb-6 overflow-hidden rounded-2xl border border-gray-100">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={coverUrl}
                  alt={insight.title}
                  className="aspect-[2/1] w-full object-cover object-center"
                />
              </div>
            ) : null}
            <div className="mb-3 flex flex-wrap items-center gap-2">
              {insight.category ? (
                <span className="text-highlight text-xs font-semibold uppercase tracking-widest font-Montserrat">
                  {insight.category}
                </span>
              ) : null}
            </div>

            <h1 className="mb-4 font-MonaSans text-3xl font-bold leading-tight text-gray-900 md:text-4xl">
              {insight.title}
            </h1>

            {(insight.author || date) && (
              <p className="mb-8 font-Montserrat text-sm text-gray-400">
                {insight.author}
                {insight.author && date ? ' · ' : ''}
                {date}
              </p>
            )}

            {paragraphs.length > 0 ? (
              // When lead-gated and not yet unlocked, show only a taste: fade the
              // body out and offer "Continue reading", which jumps to the form.
              showLeadForm ? (
                <div>
                  <div className="relative max-h-[26rem] overflow-hidden">
                    <div className="space-y-4">
                      {paragraphs.map((p, i) => (
                        <p key={i} className="font-Montserrat text-lg leading-relaxed text-gray-700">
                          <BoldZanga text={p} />
                        </p>
                      ))}
                    </div>
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-white via-white/90 to-transparent" />
                  </div>
                  <ContinueReading />
                </div>
              ) : (
                <div className="space-y-4">
                  {paragraphs.map((p, i) => (
                    <p key={i} className="font-Montserrat text-lg leading-relaxed text-gray-700">
                      <BoldZanga text={p} />
                    </p>
                  ))}
                </div>
              )
            ) : insight.excerpt ? (
              <p className="font-Montserrat text-lg leading-relaxed text-gray-700">
                <BoldZanga text={insight.excerpt} />
              </p>
            ) : null}
          </div>

          {/* Download sidebar */}
          <aside className="lg:col-span-1">
            <div id="get-the-report" className="scroll-mt-24 lg:sticky lg:top-24">
              <div className="rounded-2xl border border-gray-100 bg-gray-50 p-6">
                {showLeadForm ? (
                  <InsightLeadForm
                    insightId={insight.id}
                    buttonLabel={insight.buttonLabel || 'Download the report'}
                    hasSecondary={hasSecondary}
                    secondaryButtonLabel={insight.secondaryButtonLabel || 'Download the slides'}
                  />
                ) : (
                  <>
                    <p className="mb-1 font-MonaSans font-bold text-gray-900">Download this insight</p>
                    <p className="mb-5 font-Montserrat text-sm text-gray-500">
                      {fileLabel(insight.file)}
                      {hasSecondary ? ` · ${fileLabel(insight.secondaryFile)}` : ''}
                    </p>

                    <div className="flex flex-col gap-3">
                      <a
                        href={`/insights/${insight.id}/download`}
                        className="inline-flex items-center justify-center rounded-lg bg-terracotta px-5 py-3 font-Montserrat text-sm font-semibold text-white transition-opacity hover:opacity-90"
                      >
                        {insight.buttonLabel || 'Download'}
                      </a>
                      {hasSecondary ? (
                        <a
                          href={`/insights/${insight.id}/download?f=secondary`}
                          className="inline-flex items-center justify-center rounded-lg border border-terracotta px-5 py-3 font-Montserrat text-sm font-semibold text-terracotta transition-colors hover:bg-terracotta hover:text-white"
                        >
                          {insight.secondaryButtonLabel || 'Download'}
                        </a>
                      ) : null}
                    </div>
                  </>
                )}

                {insight.sharing ? (
                  <p className="mt-5 font-Montserrat text-sm italic text-gray-400">{insight.sharing}</p>
                ) : null}
              </div>
            </div>
          </aside>
        </div>
      </div>
    </section>
  )
}

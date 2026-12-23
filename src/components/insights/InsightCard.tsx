import React from 'react'
import Link from 'next/link'
import BoldZanga from '@/components/ui/BoldZanga'

export type InsightDoc = {
  id: string
  title: string
  excerpt?: string | null
  category?: string | null
  accessLevel?: string | null
  published?: boolean | null
  author?: string | null
  publishedDate?: string | null
  file?: { filename?: string | null; mimeType?: string | null } | string | null
  /** Resolved cover image URL (see mediaUrl in the insights page). */
  image?: string | null
}

const fileKind = (file: InsightDoc['file']): { label: string } => {
  const name = typeof file === 'object' && file ? file.filename || '' : ''
  const mime = typeof file === 'object' && file ? file.mimeType || '' : ''
  if (/\.pptx?$/i.test(name) || /presentation|powerpoint/i.test(mime)) return { label: 'Slides' }
  if (/\.pdf$/i.test(name) || /pdf/i.test(mime)) return { label: 'PDF' }
  if (/\.docx?$/i.test(name) || /word|document/i.test(mime)) return { label: 'Doc' }
  return { label: 'Document' }
}

const iconFor = (file: InsightDoc['file']): string => {
  const kind = fileKind(file).label
  if (kind === 'Slides') return '📑'
  if (kind === 'Doc') return '📝'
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

/** A single insight card — used by the /insights grid. */
export default function InsightCard({
  insight,
  entitled = false,
}: {
  insight: InsightDoc
  entitled?: boolean
}) {
  const kind = fileKind(insight.file)
  const date = formatDate(insight.publishedDate)
  const isPartnerOnly = insight.accessLevel === 'partner-only'
  const hasImage = Boolean(insight.image)

  const meta = (
    <div className="flex flex-wrap items-center gap-2 mb-2">
      {insight.category ? (
        <span className="text-highlight text-xs font-semibold uppercase tracking-wider font-Montserrat">
          {insight.category}
        </span>
      ) : null}
      <span className="bg-gray-100 text-gray-500 text-xs font-semibold px-2 py-0.5 rounded-full font-Montserrat">
        {kind.label}
      </span>
      {isPartnerOnly ? (
        <span className="bg-olive/15 text-olive-dark text-xs font-semibold px-2 py-0.5 rounded-full font-Montserrat">
          Partner only
        </span>
      ) : null}
    </div>
  )

  const body = (
    <>
      <h3 className="text-gray-900 font-bold mb-2 font-MonaSans leading-snug">
        <Link href={`/insights/${insight.id}`} className="hover:text-terracotta">
          {insight.title}
        </Link>
      </h3>
      {insight.excerpt ? (
        <p className="text-gray-500 text-sm leading-relaxed mb-4 font-Montserrat line-clamp-3">
          <BoldZanga text={insight.excerpt} />
        </p>
      ) : null}
      <div className="flex items-center justify-between gap-3">
        <Link
          href={`/insights/${insight.id}`}
          className="text-highlight text-sm font-semibold hover:underline font-Montserrat"
        >
          {isPartnerOnly && !entitled ? 'View (partners only)' : 'View'} →
        </Link>
        <div className="flex items-center gap-2 text-xs text-gray-400 font-Montserrat">
          {insight.author ? <span>{insight.author}</span> : null}
          {insight.author && date ? <span aria-hidden>·</span> : null}
          {date ? <span>{date}</span> : null}
        </div>
      </div>
    </>
  )

  // With a cover image: banner on top, content below (matches the shop/resources
  // cards). Without one: the original icon-beside-text layout.
  if (hasImage) {
    return (
      <div className="flex flex-col overflow-hidden bg-gray-50 rounded-xl border border-gray-100 hover:shadow-md transition-shadow">
        <div className="relative aspect-[2/1] w-full overflow-hidden border-b border-gray-100 bg-white">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={insight.image as string}
            alt={insight.title}
            className="absolute inset-0 h-full w-full object-cover object-center"
            loading="lazy"
          />
        </div>
        <div className="p-7">
          {meta}
          {body}
        </div>
      </div>
    )
  }

  return (
    <div className="flex gap-5 p-7 bg-gray-50 rounded-xl border border-gray-100 hover:shadow-md transition-shadow">
      <div className="text-4xl shrink-0" aria-hidden>
        {iconFor(insight.file)}
      </div>
      <div className="flex-1 min-w-0">
        {meta}
        {body}
      </div>
    </div>
  )
}

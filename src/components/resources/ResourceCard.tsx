import React from 'react'
import BoldZanga from '@/components/ui/BoldZanga'
import ShareButton from '@/components/resources/ShareButton'
import { isShareable } from '@/lib/resourceSharing'

export type ResourceDoc = {
  id: string
  title: string
  description?: string | null
  sharing?: string | null
  useWhen?: string | null
  accessLevel?: 'public' | 'partner-only' | string
  category?: string | null
  publishedAt?: string | null
  file?: unknown
  /** First-page preview (protected-media). Served via /resources/:id/preview. */
  preview?: unknown
}

/** Tint the sharing note by audience: client/participant = open, coach-only = confidential. */
const sharingTone = (sharing: string) => {
  const s = sharing.toLowerCase()
  if (/coach only|confidential|not for|reference only/.test(s)) {
    return 'bg-terracotta/10 text-terracotta-dark'
  }
  return 'bg-olive/15 text-olive-dark'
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

/** A single resource card — shared by the /resources grid and the dashboard preview. */
export default function ResourceCard({
  resource,
  hidePartnerBadge = false,
}: {
  resource: ResourceDoc
  hidePartnerBadge?: boolean
}) {
  const date = formatDate(resource.publishedAt)
  const isPartnerOnly = resource.accessLevel === 'partner-only' && !hidePartnerBadge
  const hasPreview = Boolean(resource.preview)
  return (
    <div className="flex flex-col overflow-hidden bg-gray-50 rounded-xl border border-gray-100 hover:shadow-md transition-shadow">
      {hasPreview ? (
        <div className="relative aspect-[2/1] w-full overflow-hidden border-b border-gray-100 bg-white">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`/resources/${resource.id}/preview`}
            alt={resource.title}
            className="absolute inset-0 h-full w-full object-cover object-center"
            loading="lazy"
          />
        </div>
      ) : null}
      <div className={`flex gap-5 ${hasPreview ? 'p-6' : 'p-7'}`}>
        {!hasPreview ? (
          <div className="text-4xl shrink-0">{iconFor(resource.category)}</div>
        ) : null}
        <div className="flex-1">
        {!hasPreview ? (
          <>
            <div className="flex items-center gap-2 mb-2">
              {resource.category ? (
                <span className="text-highlight text-xs font-semibold uppercase tracking-wider font-Montserrat">
                  {resource.category}
                </span>
              ) : null}
              {isPartnerOnly ? (
                <span className="bg-olive/15 text-olive-dark text-xs font-semibold px-2 py-0.5 rounded-full font-Montserrat">
                  Partner only
                </span>
              ) : null}
            </div>
            <h3 className="text-gray-900 font-bold mb-2 font-MonaSans leading-snug">
              {resource.title}
            </h3>
          </>
        ) : null}
        {resource.description ? (
          <p className="text-gray-500 text-sm leading-relaxed mb-3 font-Montserrat whitespace-pre-line">
            <BoldZanga text={resource.description} />
          </p>
        ) : null}
        {resource.useWhen ? (
          <p className="mb-3 font-Montserrat text-sm leading-relaxed text-gray-600">
            <span className="font-semibold text-gray-700">Use this when:</span>{' '}
            {resource.useWhen}
          </p>
        ) : null}
        {resource.sharing ? (
          <div className="mb-4">
            <span
              className={`inline-block rounded-full px-2.5 py-0.5 font-Montserrat text-xs font-semibold ${sharingTone(
                resource.sharing,
              )}`}
            >
              {resource.sharing}
            </span>
          </div>
        ) : null}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-4">
            <a
              href={`/resources/${resource.id}/download`}
              className="text-highlight text-sm font-semibold hover:underline font-Montserrat"
            >
              Download →
            </a>
            {isShareable(resource.sharing) ? (
              <ShareButton resourceId={resource.id} />
            ) : null}
          </div>
          {date ? <span className="text-gray-400 text-xs font-Montserrat">{date}</span> : null}
        </div>
      </div>
      </div>
    </div>
  )
}

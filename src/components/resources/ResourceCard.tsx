import React from 'react'
import BoldZanga from '@/components/ui/BoldZanga'

export type ResourceDoc = {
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

/** A single resource card — shared by the /resources grid and the dashboard preview. */
export default function ResourceCard({ resource }: { resource: ResourceDoc }) {
  const date = formatDate(resource.publishedAt)
  const isPartnerOnly = resource.accessLevel === 'partner-only'
  return (
    <div className="flex gap-5 p-7 bg-gray-50 rounded-xl border border-gray-100 hover:shadow-md transition-shadow">
      <div className="text-4xl shrink-0">{iconFor(resource.category)}</div>
      <div className="flex-1">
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
        <h3 className="text-gray-900 font-bold mb-2 font-MonaSans leading-snug">{resource.title}</h3>
        {resource.description ? (
          <p className="text-gray-500 text-sm leading-relaxed mb-4 font-Montserrat">
            <BoldZanga text={resource.description} />
          </p>
        ) : null}
        <div className="flex items-center justify-between gap-3">
          <a
            href={`/resources/${resource.id}/download`}
            className="text-highlight text-sm font-semibold hover:underline font-Montserrat"
          >
            Download →
          </a>
          {date ? <span className="text-gray-400 text-xs font-Montserrat">{date}</span> : null}
        </div>
      </div>
    </div>
  )
}

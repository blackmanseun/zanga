import React from 'react'
import type { ResourceSectionSlug } from '@/partners/resourceSections'

/** Inner SVG paths per section, drawn at the size the caller passes. */
const GLYPHS: Record<ResourceSectionSlug, React.ReactNode> = {
  'getting-started': (
    <>
      <circle cx="12" cy="12" r="9" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M10 9l5 3-5 3V9z" />
    </>
  ),
  'about-zanga': (
    <>
      <circle cx="12" cy="12" r="9" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 11v5M12 7.5h.01" />
    </>
  ),
  assessments: (
    <>
      <path strokeLinecap="round" strokeLinejoin="round" d="M6 4h12v16H6z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 9h6M9 13h6M9 17h3" />
    </>
  ),
  marketing: (
    <>
      <path strokeLinecap="round" strokeLinejoin="round" d="M4 10v4h3l7 4V6l-7 4H4z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M18 9.5a3 3 0 010 5" />
    </>
  ),
}

export function SectionGlyph({
  slug,
  className = 'h-6 w-6',
}: {
  slug: ResourceSectionSlug
  className?: string
}) {
  return (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
      {GLYPHS[slug]}
    </svg>
  )
}

import React from 'react'

/**
 * Placeholder product thumbnail. Products have no cover image in the CMS yet,
 * so this renders a branded, category-tinted tile with a document glyph —
 * intentional-looking rather than a broken image. Swap for a real <img> once a
 * cover-image field is added to the Products collection.
 */

// On-brand tint pairs; pick deterministically so a product always looks the same.
const TINTS = [
  'bg-terracotta/10 text-terracotta',
  'bg-olive/15 text-olive-dark',
  'bg-primary/5 text-primary',
  'bg-terracotta/15 text-terracotta-dark',
  'bg-olive/10 text-olive-dark',
]

function tintFor(key: string): string {
  let hash = 0
  for (let i = 0; i < key.length; i++) hash = (hash * 31 + key.charCodeAt(i)) >>> 0
  return TINTS[hash % TINTS.length]
}

export default function ProductThumb({
  title,
  category,
  className = 'h-16 w-16',
}: {
  title: string
  category?: string | null
  className?: string
}) {
  const tint = tintFor(category || title || 'x')
  return (
    <div
      className={`flex shrink-0 items-center justify-center rounded-lg ${tint} ${className}`}
      aria-hidden="true"
    >
      <svg className="h-1/2 w-1/2" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M14 3v4a1 1 0 0 0 1 1h4M14 3H7a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1V8l-4-5Z"
        />
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6M9 16h4" />
      </svg>
    </div>
  )
}

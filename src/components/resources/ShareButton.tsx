'use client'
import React, { useState } from 'react'

/**
 * Copies the public share link for a resource (`/share/:id`) to the clipboard
 * so a coach can send it to a client. Only rendered for shareable resources.
 */
export default function ShareButton({ resourceId }: { resourceId: string }) {
  const [copied, setCopied] = useState(false)

  const copy = async () => {
    const url = `${window.location.origin}/share/${resourceId}`
    try {
      await navigator.clipboard.writeText(url)
    } catch {
      // Clipboard API unavailable (e.g. non-secure context) — let the user copy manually.
      window.prompt('Copy this link to share with your client:', url)
      return
    }
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <button
      type="button"
      onClick={copy}
      aria-label="Copy a shareable link to this resource"
      className="inline-flex items-center gap-1.5 text-olive-dark text-sm font-semibold hover:underline font-Montserrat"
    >
      {copied ? 'Link copied ✓' : 'Share link ↗'}
    </button>
  )
}

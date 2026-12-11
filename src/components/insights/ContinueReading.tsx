'use client'

import React from 'react'

/**
 * "Continue reading" control on a lead-gated insight. Scrolls the email-capture
 * form into view and focuses + briefly highlights its first field, so the jump
 * is obvious even when the form is already visible (e.g. the sticky sidebar on
 * desktop). Targets the form card (#get-the-report) and the name input
 * (#lead-name) rendered by InsightLeadForm.
 */
export default function ContinueReading() {
  const handleClick = () => {
    const card = document.getElementById('get-the-report')
    card?.scrollIntoView({ behavior: 'smooth', block: 'center' })

    const input = document.getElementById('lead-name') as HTMLInputElement | null
    if (!input) return
    // Let the smooth scroll start before focusing, and don't let focus re-jump.
    window.setTimeout(() => {
      input.focus({ preventScroll: true })
      input.classList.remove('zanga-field-highlight')
      // Reflow so the animation restarts if clicked again.
      void input.offsetWidth
      input.classList.add('zanga-field-highlight')
      window.setTimeout(() => input.classList.remove('zanga-field-highlight'), 2400)
    }, 350)
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      className="mt-2 inline-flex items-center gap-1.5 font-Montserrat text-sm font-semibold text-terracotta transition-colors hover:text-terracotta-dark"
    >
      Continue reading <span aria-hidden="true">↓</span>
    </button>
  )
}

'use client'

import React, { useState, useTransition } from 'react'
import { requestInsightDownload } from '@/forms/actions'
import { HONEYPOT_FIELD } from '@/forms/options'

/**
 * Lead-capture gate for an email-gated insight. On submit it records the lead
 * (Report Requests + Odoo CRM) and, on success, starts the download via a
 * short-lived signed URL and shows a thank-you with a manual fallback link.
 */
export default function InsightLeadForm({
  insightId,
  buttonLabel = 'Download the report',
  hasSecondary = false,
  secondaryButtonLabel = 'Download the slides',
}: {
  insightId: string
  buttonLabel?: string
  hasSecondary?: boolean
  secondaryButtonLabel?: string
}) {
  const [pending, startTransition] = useTransition()
  const [error, setError] = useState('')
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null)

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')
    const formData = new FormData(event.currentTarget)
    startTransition(async () => {
      try {
        const result = await requestInsightDownload(formData)
        if (result.ok) {
          setDownloadUrl(result.downloadUrl)
          // Auto-start a single-file download (served as an attachment, so no
          // navigation). With two files, let the visitor choose from the buttons.
          if (!hasSecondary) window.location.href = result.downloadUrl
        } else {
          setError(result.error)
        }
      } catch {
        setError('We couldn’t reach the server. Please check your connection and try again.')
      }
    })
  }

  if (downloadUrl) {
    // The unlock token covers the whole insight, so the secondary file reuses it.
    const secondaryUrl = hasSecondary ? `${downloadUrl}&f=secondary` : null
    return (
      <div className="space-y-4">
        <div>
          <p className="font-MonaSans font-bold text-gray-900">Your download is ready</p>
          <p className="mt-1 font-Montserrat text-sm text-gray-500">
            {secondaryUrl
              ? 'Download each file below.'
              : 'If it doesn’t start automatically, use the button below.'}
          </p>
        </div>
        <div className="flex flex-col gap-3">
          <a
            href={downloadUrl}
            className="inline-flex items-center justify-center rounded-lg bg-terracotta px-5 py-3 font-Montserrat text-sm font-semibold text-white transition-opacity hover:opacity-90"
          >
            {buttonLabel}
          </a>
          {secondaryUrl ? (
            <a
              href={secondaryUrl}
              className="inline-flex items-center justify-center rounded-lg border border-terracotta px-5 py-3 font-Montserrat text-sm font-semibold text-terracotta transition-colors hover:bg-terracotta hover:text-white"
            >
              {secondaryButtonLabel}
            </a>
          ) : null}
        </div>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <p className="font-MonaSans font-bold text-gray-900">Get the full report</p>
        <p className="mt-1 font-Montserrat text-sm text-gray-500">
          Tell us where to send it and the download will unlock.
        </p>
      </div>

      <input type="hidden" name="insightId" value={insightId} />

      <div>
        <label htmlFor="lead-name" className="sr-only">
          Full name
        </label>
        <input
          id="lead-name"
          name="name"
          type="text"
          required
          autoComplete="name"
          placeholder="Full name"
          className="w-full rounded-lg border border-gray-200 bg-white px-4 py-2.5 font-Montserrat text-sm text-gray-900 placeholder:text-gray-400 focus:border-terracotta focus:outline-none"
        />
      </div>
      <div>
        <label htmlFor="lead-email" className="sr-only">
          Work email
        </label>
        <input
          id="lead-email"
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder="Work email"
          className="w-full rounded-lg border border-gray-200 bg-white px-4 py-2.5 font-Montserrat text-sm text-gray-900 placeholder:text-gray-400 focus:border-terracotta focus:outline-none"
        />
      </div>
      <div>
        <label htmlFor="lead-org" className="sr-only">
          Organisation
        </label>
        <input
          id="lead-org"
          name="organisation"
          type="text"
          autoComplete="organization"
          placeholder="Organisation (optional)"
          className="w-full rounded-lg border border-gray-200 bg-white px-4 py-2.5 font-Montserrat text-sm text-gray-900 placeholder:text-gray-400 focus:border-terracotta focus:outline-none"
        />
      </div>

      {/* Honeypot: hidden from real users; bots that fill it create no lead. */}
      <input
        type="text"
        name={HONEYPOT_FIELD}
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="hidden"
      />

      {error ? <p className="font-Montserrat text-sm text-red-600">{error}</p> : null}

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-lg bg-terracotta px-5 py-3 font-Montserrat text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {pending ? 'Sending…' : buttonLabel}
      </button>

      <p className="font-Montserrat text-xs leading-relaxed text-gray-400">
        We’ll use your details to send you the report and follow up on your interest. We never share
        them.
      </p>
    </form>
  )
}

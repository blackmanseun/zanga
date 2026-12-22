import React from 'react'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getPayload } from 'payload'
import config from '@payload-config'
import { isShareable } from '@/lib/resourceSharing'
import BoldZanga from '@/components/ui/BoldZanga'

export const dynamic = 'force-dynamic'

async function getResource(id: string): Promise<Record<string, unknown> | null> {
  const payload = await getPayload({ config })
  try {
    const r = await payload.findByID({
      collection: 'resources',
      id,
      depth: 1,
      overrideAccess: true,
    })
    return r as unknown as Record<string, unknown>
  } catch {
    return null
  }
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const r = await getResource(id)
  if (!r || !isShareable(r.sharing as string | null)) return { title: 'Resource — Zanga' }
  return { title: `${r.title as string} — Zanga` }
}

/**
 * Public landing page for a shared resource. Anyone with the link can view or
 * download the document, but only if it is shareable; coach-only/confidential
 * resources 404 here (same predicate as the file route).
 */
export default async function SharePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const resource = await getResource(id)
  if (!resource || !isShareable(resource.sharing as string | null)) notFound()

  const title = resource.title as string
  const description = (resource.description as string | null) || null
  const hasFile = Boolean((resource.file as { filename?: string } | null)?.filename)

  return (
    <main className="min-h-[70vh] bg-gray-50 px-6 py-16">
      <div className="mx-auto max-w-2xl rounded-2xl border border-gray-100 bg-white p-8 shadow-sm sm:p-12">
        <p className="mb-3 font-Montserrat text-xs font-semibold uppercase tracking-wider text-highlight">
          Shared with you
        </p>
        <h1 className="mb-4 font-MonaSans text-2xl font-bold leading-tight text-primary sm:text-3xl">
          {title}
        </h1>
        {description ? (
          <p className="mb-8 whitespace-pre-line font-Montserrat leading-relaxed text-gray-600">
            <BoldZanga text={description} />
          </p>
        ) : null}

        {hasFile ? (
          <div className="flex flex-wrap items-center gap-3">
            <a
              href={`/share/${id}/file`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center rounded-full bg-terracotta px-6 py-3 font-Montserrat text-sm font-semibold text-white transition-colors hover:bg-terracotta-dark"
            >
              View document
            </a>
            <a
              href={`/share/${id}/file?download=1`}
              className="inline-flex items-center rounded-full border border-gray-200 px-6 py-3 font-Montserrat text-sm font-semibold text-gray-700 transition-colors hover:bg-gray-50"
            >
              Download
            </a>
          </div>
        ) : (
          <p className="font-Montserrat text-gray-500">This document is not available right now.</p>
        )}

        <p className="mt-10 border-t border-gray-100 pt-6 font-Montserrat text-sm text-gray-400">
          Shared via{' '}
          <Link href="/" className="text-highlight hover:underline">
            Zanga
          </Link>
          .
        </p>
      </div>
    </main>
  )
}

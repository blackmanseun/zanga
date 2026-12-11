'use server'

import { getPayload, type Payload } from 'payload'
import { headers as nextHeaders } from 'next/headers'
import config from '@payload-config'
import { createPartner } from './importActions'

async function getAdminPayload(): Promise<Payload | null> {
  const payload = await getPayload({ config })
  const { user } = await payload.auth({ headers: await nextHeaders() })
  if (!user || user.collection !== 'users' || (user as { role?: string }).role !== 'admin') {
    return null
  }
  return payload
}

export type ConvertResult = { ok: true; partnerId: string; email: string } | { ok: false; error: string }

/**
 * Turn a partner application into an individual partner account: create the
 * partner (approved, activation email sent — no password set here), then mark
 * the application closed. The name is a best-effort split of the full name; an
 * admin can refine it on the partner afterwards.
 */
export async function createPartnerFromApplication(applicationId: string): Promise<ConvertResult> {
  const payload = await getAdminPayload()
  if (!payload) return { ok: false, error: 'You must be signed in as an admin to do that.' }
  if (!applicationId) return { ok: false, error: 'Save the application first.' }

  try {
    const app = (await payload.findByID({
      collection: 'partner-applications',
      id: applicationId,
      depth: 0,
      overrideAccess: true,
    })) as unknown as Record<string, unknown>

    const fullName = String(app.fullName ?? '').trim()
    const email = String(app.email ?? '').trim()
    if (!email) return { ok: false, error: 'This application has no email address.' }

    const parts = fullName.split(/\s+/).filter(Boolean)
    const firstName = parts[0] || email.split('@')[0]
    const lastName = parts.length > 1 ? parts.slice(1).join(' ') : '-'

    const res = await createPartner({
      firstName,
      lastName,
      email,
      country: String(app.location ?? '') || undefined,
    })
    if (!res.ok) return { ok: false, error: res.error }

    // Mark the application handled (best-effort; don't fail the conversion if it doesn't stick).
    try {
      await payload.update({
        collection: 'partner-applications',
        id: applicationId,
        data: { status: 'closed' },
        overrideAccess: true,
      })
    } catch {
      /* ignore */
    }

    return { ok: true, partnerId: res.id, email: res.email }
  } catch (error) {
    console.error('Convert application failed', error)
    return { ok: false, error: 'Could not create a partner from this application.' }
  }
}

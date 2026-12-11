'use server'

import { getPayload } from 'payload'
import { headers as nextHeaders } from 'next/headers'
import config from '@payload-config'

/**
 * Server actions behind the custom "Partner approvals" admin view.
 * Every action re-checks that the caller is a signed-in admin (role === 'admin')
 * before touching a partner record — the view lives under /admin, but the action
 * must not trust that alone.
 */

export type AdminActionResult = { ok: true } | { ok: false; error: string }

async function getAdminPayload() {
  const payload = await getPayload({ config })
  const { user } = await payload.auth({ headers: await nextHeaders() })
  if (!user || user.collection !== 'users' || (user as { role?: string }).role !== 'admin') {
    return null
  }
  return payload
}

/**
 * Approve or suspend a partner. Approving a pending account flips its status to
 * `approved`, which fires the Partners afterChange hook → the Brevo approval
 * email. There is no dedicated "rejected" status, so a declined signup is set to
 * `suspended` (kept on record, cannot sign in).
 */
export async function setPartnerStatus(
  id: string,
  status: 'approved' | 'suspended',
): Promise<AdminActionResult> {
  const payload = await getAdminPayload()
  if (!payload) return { ok: false, error: 'You must be signed in as an admin to do that.' }

  try {
    await payload.update({
      collection: 'partners',
      id,
      data: { status },
      overrideAccess: true,
    })
    return { ok: true }
  } catch (error) {
    console.error('Failed to update partner status', error)
    return { ok: false, error: 'Could not update the partner. Please try again.' }
  }
}

/** Approve or suspend several partners at once (for the bulk action bar). */
export async function setPartnersStatus(
  ids: string[],
  status: 'approved' | 'suspended',
): Promise<AdminActionResult> {
  const payload = await getAdminPayload()
  if (!payload) return { ok: false, error: 'You must be signed in as an admin to do that.' }
  if (ids.length === 0) return { ok: true }

  try {
    await Promise.all(
      ids.map((id) =>
        payload.update({ collection: 'partners', id, data: { status }, overrideAccess: true }),
      ),
    )
    return { ok: true }
  } catch (error) {
    console.error('Failed to bulk-update partner status', error)
    return { ok: false, error: 'Could not update some partners. Please refresh and try again.' }
  }
}

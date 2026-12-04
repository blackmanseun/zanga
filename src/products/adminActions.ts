'use server'

import { getPayload } from 'payload'
import { headers as nextHeaders } from 'next/headers'
import config from '@payload-config'

/**
 * Server actions behind the custom "Catalogue manager" admin view.
 * Every action re-checks that the caller is a signed-in admin (role === 'admin')
 * before touching a product — the view lives under /admin, but the action must
 * not trust that alone.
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

/** Show or hide a single product in the shop (toggles the `active` flag). */
export async function setProductActive(id: string, active: boolean): Promise<AdminActionResult> {
  const payload = await getAdminPayload()
  if (!payload) return { ok: false, error: 'You must be signed in as an admin to do that.' }

  try {
    await payload.update({ collection: 'products', id, data: { active }, overrideAccess: true })
    return { ok: true }
  } catch (error) {
    console.error('Failed to update product', error)
    return { ok: false, error: 'Could not update the product. Please try again.' }
  }
}

/** Show or hide several products at once (for the bulk action bar). */
export async function setProductsActive(
  ids: string[],
  active: boolean,
): Promise<AdminActionResult> {
  const payload = await getAdminPayload()
  if (!payload) return { ok: false, error: 'You must be signed in as an admin to do that.' }
  if (ids.length === 0) return { ok: true }

  try {
    await Promise.all(
      ids.map((id) =>
        payload.update({ collection: 'products', id, data: { active }, overrideAccess: true }),
      ),
    )
    return { ok: true }
  } catch (error) {
    console.error('Failed to bulk-update products', error)
    return { ok: false, error: 'Could not update some products. Please refresh and try again.' }
  }
}

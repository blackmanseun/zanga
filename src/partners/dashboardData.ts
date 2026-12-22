import 'server-only'
import { redirect } from 'next/navigation'
import { headers as nextHeaders } from 'next/headers'
import { getPayload } from 'payload'
import config from '@payload-config'

/**
 * The partner fields the dashboard reads. Loaded from the authenticated session.
 */
export type DashboardPartner = {
  id: string
  firstName?: string
  lastName?: string
  email: string
  phone?: string | null
  address?: string | null
  city?: string | null
  country?: string | null
  photoUrl?: string | null
  status?: string
  accountType?: string
  organisationName?: string | null
  logoUrl?: string | null
  group?: unknown
}

/**
 * Authenticates the current request and returns the partner session for the
 * dashboard. Redirects to the partner login when there's no partner signed in.
 * Shared by the dashboard layout and each of its routes so the gate lives in one
 * place.
 */
export async function getDashboardPartner() {
  const payload = await getPayload({ config })
  const { user } = await payload.auth({ headers: await nextHeaders() })

  if (!user || user.collection !== 'partners') {
    redirect('/partners/login')
  }

  return { payload, user, partner: user as unknown as DashboardPartner }
}

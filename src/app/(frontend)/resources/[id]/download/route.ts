import { NextResponse, type NextRequest } from 'next/server'
import { getPayload } from 'payload'
import config from '@payload-config'
import { deliverProtectedFile } from '@/lib/protectedDownload'

type AuthedUser = { id: string; collection?: string; role?: string; status?: string } | null

/** Admins/editors, or an approved partner, may fetch partner-only files. */
function isEntitled(user: AuthedUser): boolean {
  if (!user) return false
  if (user.collection === 'users') return true // admin/editor (they manage the CMS)
  if (user.collection === 'partners') return user.status === 'approved'
  return false
}

/**
 * GET /resources/:id/download
 * Entitlement-checked download for a resource's protected file. Public resources
 * are available to anyone; partner-only resources require an approved partner (or
 * an admin). With R2 configured, redirects to a short-lived presigned URL; in dev
 * without R2, streams the file from local disk.
 */
export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const payload = await getPayload({ config })

  const { user } = await payload.auth({ headers: _req.headers })

  let resource: Record<string, unknown> | null = null
  try {
    resource = (await payload.findByID({
      collection: 'resources',
      id,
      depth: 1,
      overrideAccess: true,
    })) as unknown as Record<string, unknown>
  } catch {
    resource = null
  }
  if (!resource) {
    return NextResponse.json({ error: 'Resource not found.' }, { status: 404 })
  }

  if (resource.accessLevel === 'partner-only' && !isEntitled(user as AuthedUser)) {
    return NextResponse.json(
      { error: 'This resource is available to approved partners only.' },
      { status: 403 },
    )
  }

  const file = resource.file as { filename?: string; mimeType?: string } | null | undefined
  return deliverProtectedFile(file)
}

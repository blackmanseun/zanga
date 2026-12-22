import { NextResponse, type NextRequest } from 'next/server'
import { getPayload } from 'payload'
import config from '@payload-config'
import { deliverProtectedFile } from '@/lib/protectedDownload'

type AuthedUser = { id: string; collection?: string; role?: string; status?: string } | null

/** Admins/editors, or an approved partner, may fetch partner-only files. */
function isEntitled(user: AuthedUser): boolean {
  if (!user) return false
  if (user.collection === 'users') return true // admin/editor
  if (user.collection === 'partners') return user.status === 'approved'
  return false
}

/**
 * GET /resources/:id/preview
 * Entitlement-checked first-page preview image for a resource. Gated exactly
 * like the download, so previews of partner-only (and confidential) documents
 * are never served publicly. Delivered inline so an <img> can render it.
 */
export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const payload = await getPayload({ config })

  const { user } = await payload.auth({ headers: req.headers })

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

  const preview = resource.preview as { filename?: string; mimeType?: string } | null | undefined
  return deliverProtectedFile(preview, { inline: true })
}

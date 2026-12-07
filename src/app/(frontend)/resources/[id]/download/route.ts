import { NextResponse, type NextRequest } from 'next/server'
import { getPayload } from 'payload'
import config from '@payload-config'
import { GetObjectCommand } from '@aws-sdk/client-s3'
import { getSignedUrl } from '@aws-sdk/s3-request-presigner'
import fs from 'fs'
import path from 'path'
import { getR2Client, isR2Configured, R2_BUCKET } from '@/lib/r2'
import { PROTECTED_MEDIA_DIR } from '@/lib/protectedMedia'

// Presigned links are short-lived: long enough to start a download, short
// enough that a leaked URL is useless within minutes.
const PRESIGN_TTL_SECONDS = 300

type AuthedUser = { id: string; collection?: string; role?: string; status?: string } | null

/** Admins/editors, or an approved partner, may fetch partner-only files. */
function isEntitled(user: AuthedUser): boolean {
  if (!user) return false
  if (user.collection === 'users') return true // admin/editor (they manage the CMS)
  if (user.collection === 'partners') return user.status === 'approved'
  return false
}

const safeFilename = (name: string) => name.replace(/["\\\r\n]/g, '')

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
  if (!file || typeof file !== 'object' || !file.filename) {
    return NextResponse.json({ error: 'This resource has no downloadable file.' }, { status: 404 })
  }
  const filename = file.filename
  const disposition = `attachment; filename="${safeFilename(filename)}"`

  // R2: hand back a short-lived presigned URL and redirect to it.
  if (isR2Configured()) {
    const command = new GetObjectCommand({
      Bucket: R2_BUCKET,
      Key: filename,
      ResponseContentDisposition: disposition,
      ...(file.mimeType ? { ResponseContentType: file.mimeType } : {}),
    })
    const url = await getSignedUrl(getR2Client(), command, { expiresIn: PRESIGN_TTL_SECONDS })
    return NextResponse.redirect(url, 302)
  }

  // Dev fallback: stream from local disk.
  const filePath = path.join(PROTECTED_MEDIA_DIR, filename)
  if (!fs.existsSync(filePath)) {
    return NextResponse.json(
      { error: 'Downloads require R2 storage, which is not configured in this environment.' },
      { status: 503 },
    )
  }
  const data = fs.readFileSync(filePath)
  return new NextResponse(new Uint8Array(data), {
    status: 200,
    headers: {
      'Content-Type': file.mimeType || 'application/octet-stream',
      'Content-Disposition': disposition,
      'Cache-Control': 'private, no-store',
    },
  })
}

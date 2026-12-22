import { NextResponse } from 'next/server'
import { GetObjectCommand } from '@aws-sdk/client-s3'
import { getSignedUrl } from '@aws-sdk/s3-request-presigner'
import fs from 'fs'
import path from 'path'
import { getR2Client, isR2Configured, R2_BUCKET } from '@/lib/r2'
import { PROTECTED_MEDIA_DIR } from '@/lib/protectedMedia'

// Presigned links are short-lived: long enough to start a download, short
// enough that a leaked URL is useless within minutes.
const PRESIGN_TTL_SECONDS = 300

const safeFilename = (name: string) => name.replace(/["\\\r\n]/g, '')

export type ProtectedFile = { filename?: string | null; mimeType?: string | null } | null | undefined

/**
 * Deliver a protected-media file to an already-authorised caller. With R2
 * configured, redirects to a short-lived presigned URL; in dev without R2, it
 * streams the file from local disk. Entitlement/authorisation is the caller's
 * job — this only turns a stored file into a download response.
 */
export async function deliverProtectedFile(
  file: ProtectedFile,
  opts?: { inline?: boolean },
): Promise<NextResponse> {
  if (!file || typeof file !== 'object' || !file.filename) {
    return NextResponse.json({ error: 'This item has no downloadable file.' }, { status: 404 })
  }
  const filename = file.filename
  const dispositionType = opts?.inline ? 'inline' : 'attachment'
  const disposition = `${dispositionType}; filename="${safeFilename(filename)}"`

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

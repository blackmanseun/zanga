import { NextResponse, type NextRequest } from 'next/server'
import { getPayload } from 'payload'
import config from '@payload-config'
import { deliverProtectedFile } from '@/lib/protectedDownload'
import { isShareable } from '@/lib/resourceSharing'

/**
 * GET /share/:id/file
 * PUBLIC delivery of a resource a coach has chosen to share. No auth — the coach
 * deliberately sent the link. The shareable predicate is the gate: coach-only,
 * confidential, and "check first" resources are refused here even though the
 * route is public, so a leaked/guessed id can never expose them.
 *
 * Served inline for viewing; ?download=1 forces an attachment.
 */
export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const payload = await getPayload({ config })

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

  if (!resource || !isShareable(resource.sharing as string | null)) {
    return NextResponse.json({ error: 'This resource is not available to share.' }, { status: 404 })
  }

  const file = resource.file as { filename?: string; mimeType?: string } | null | undefined
  const download = req.nextUrl.searchParams.get('download') === '1'
  return deliverProtectedFile(file, { inline: !download })
}

import { NextResponse, type NextRequest } from 'next/server'
import { getPayload } from 'payload'
import config from '@payload-config'
import { deliverProtectedFile } from '@/lib/protectedDownload'

/**
 * GET /insights/:id/download
 * Open download for an insight's file. Insights are public, so there is no
 * entitlement check — this just turns the stored file into a download response
 * (presigned R2 URL in prod, streamed from disk in dev).
 */
export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const payload = await getPayload({ config })

  let insight: Record<string, unknown> | null = null
  try {
    insight = (await payload.findByID({
      collection: 'insights',
      id,
      depth: 1,
      overrideAccess: true,
    })) as unknown as Record<string, unknown>
  } catch {
    insight = null
  }
  if (!insight) {
    return NextResponse.json({ error: 'Insight not found.' }, { status: 404 })
  }

  const file = insight.file as { filename?: string; mimeType?: string } | null | undefined
  return deliverProtectedFile(file)
}

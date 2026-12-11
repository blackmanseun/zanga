import { NextResponse, type NextRequest } from 'next/server'
import { getPayload } from 'payload'
import config from '@payload-config'
import { deliverProtectedFile } from '@/lib/protectedDownload'
import { verifyInsightDownloadToken } from '@/lib/insightGate'

type AuthedUser = { id: string; collection?: string; role?: string; status?: string } | null

/** Admins/editors, or an approved partner, may fetch partner-only files. */
function isEntitled(user: AuthedUser): boolean {
  if (!user) return false
  if (user.collection === 'users') return true // admin/editor
  if (user.collection === 'partners') return user.status === 'approved'
  return false
}

/**
 * GET /insights/:id/download  (optionally ?f=secondary for the second file)
 * Public insights download for anyone; partner-only insights require an approved
 * partner (or an admin). Serves the primary file by default, or the secondary
 * file (e.g. slides) when ?f=secondary is passed.
 */
export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const which = req.nextUrl.searchParams.get('f')
  const payload = await getPayload({ config })

  const { user } = await payload.auth({ headers: req.headers })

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

  const entitled = isEntitled(user as AuthedUser)

  if (insight.accessLevel === 'partner-only' && !entitled) {
    return NextResponse.json(
      { error: 'This insight is available to approved partners only.' },
      { status: 403 },
    )
  }

  // Email-gated insights need a valid unlock token from the lead-capture form
  // (partners/admins bypass the gate).
  if (insight.leadGated && !entitled) {
    const token = req.nextUrl.searchParams.get('t')
    if (!verifyInsightDownloadToken(id, token)) {
      return NextResponse.json(
        { error: 'This download requires the request form. Please request it from the insight page.' },
        { status: 403 },
      )
    }
  }

  const key = which === 'secondary' ? 'secondaryFile' : 'file'
  const file = insight[key] as { filename?: string; mimeType?: string } | null | undefined
  if (!file) {
    return NextResponse.json({ error: 'File not found.' }, { status: 404 })
  }
  return deliverProtectedFile(file)
}

import { NextResponse, type NextRequest } from 'next/server'
import { getPayload } from 'payload'
import config from '@payload-config'
import { deliverProtectedFile } from '@/lib/protectedDownload'

type AuthedUser = { id: string; collection?: string } | null

type OrderItem = { product?: string | { id?: string } | null }
type OrderDoc = {
  id: string
  paymentStatus?: string
  accessToken?: string | null
  partner?: string | { id?: string } | null
  items?: OrderItem[]
}

const relId = (rel: unknown): string | undefined => {
  if (!rel) return undefined
  if (typeof rel === 'string') return rel
  if (typeof rel === 'object' && 'id' in (rel as Record<string, unknown>)) {
    return String((rel as { id?: unknown }).id ?? '') || undefined
  }
  return undefined
}

/**
 * GET /shop/orders/:orderRef/download/:productId?token=...
 * Delivers a purchased product's protected file. Authorised by EITHER the order's
 * access token (works from an emailed receipt, no login needed) OR a logged-in
 * session that owns the order (the buying partner, or an admin). The order must
 * be paid, and the product must actually be on the order.
 */
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ orderRef: string; productId: string }> },
) {
  const { orderRef, productId } = await params
  const token = req.nextUrl.searchParams.get('token')
  const payload = await getPayload({ config })

  let order: OrderDoc | null = null
  try {
    const res = await payload.find({
      collection: 'orders',
      where: { orderRef: { equals: orderRef } },
      limit: 1,
      depth: 0,
      overrideAccess: true,
    })
    order = (res.docs[0] as unknown as OrderDoc) ?? null
  } catch {
    order = null
  }
  if (!order) {
    return NextResponse.json({ error: 'Order not found.' }, { status: 404 })
  }

  if (order.paymentStatus !== 'paid') {
    return NextResponse.json(
      { error: 'This order has not been paid, so its files are not available yet.' },
      { status: 403 },
    )
  }

  // Authorise: a valid access token, or an owning partner / admin session.
  const { user } = await payload.auth({ headers: req.headers })
  const authed = user as AuthedUser
  const byToken = Boolean(token && order.accessToken && token === order.accessToken)
  const byAdmin = authed?.collection === 'users'
  const byPartner =
    authed?.collection === 'partners' && relId(order.partner) === authed.id
  if (!byToken && !byAdmin && !byPartner) {
    return NextResponse.json({ error: 'This download link is not valid for this order.' }, { status: 403 })
  }

  // The product must be one that was actually purchased on this order.
  const onOrder = (order.items ?? []).some((item) => relId(item.product) === productId)
  if (!onOrder) {
    return NextResponse.json({ error: 'That item is not part of this order.' }, { status: 404 })
  }

  let file: { filename?: string | null; mimeType?: string | null } | null = null
  try {
    const product = (await payload.findByID({
      collection: 'products',
      id: productId,
      depth: 1,
      overrideAccess: true,
    })) as unknown as { file?: { filename?: string; mimeType?: string } | null }
    file = product?.file ?? null
  } catch {
    file = null
  }

  return deliverProtectedFile(file)
}

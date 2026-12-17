import { getPayload } from 'payload'
import config from '@payload-config'
import { verifyToken } from '@/lib/dpo'
import { orderDownloadUrl } from '@/lib/orderLinks'
import {
  sendOrderReceiptEmail,
  sendOnboardingEmail,
  sendPublicDetailsEmail,
  sendOrderNotificationEmail,
} from '@/email/partnerEmails'

export type OrderItemView = { title: string; amount: number; downloadUrl: string; hasFile: boolean }
export type OrderView = {
  orderRef: string
  currency: string
  total: number
  email: string | null
  items: OrderItemView[]
  /** True when any purchased product is a programme that needs cohort onboarding. */
  needsOnboarding: boolean
  /** True when any purchased product is public (drives the details-form flow). */
  isPublicOrder: boolean
}

export type FulfilmentResult =
  | { status: 'paid'; view: OrderView }
  | { status: 'failed' }
  | { status: 'unconfirmed' }
  | { status: 'notfound' }

type PartnerRel = { id?: string; email?: string; firstName?: string } | string | null | undefined
type RawItem = {
  product?:
    | { id?: string; file?: unknown; needsOnboarding?: boolean; accessLevel?: string }
    | string
    | null
  title?: string
  amount?: number
}
type RawOrder = {
  id: string
  orderRef: string
  currency: string
  total: number
  paymentStatus?: string
  dpoToken?: string | null
  accessToken?: string | null
  guestEmail?: string | null
  partner?: PartnerRel
  items?: RawItem[]
}

const relId = (rel: unknown): string | undefined => {
  if (!rel) return undefined
  if (typeof rel === 'string') return rel
  if (typeof rel === 'object' && 'id' in (rel as Record<string, unknown>)) {
    return String((rel as { id?: unknown }).id ?? '') || undefined
  }
  return undefined
}

const partnerObj = (rel: PartnerRel) =>
  rel && typeof rel === 'object' ? (rel as { email?: string; firstName?: string }) : null

const buyerEmail = (order: RawOrder): string | null =>
  partnerObj(order.partner)?.email || order.guestEmail || null

function buildView(order: RawOrder): OrderView {
  const token = order.accessToken ?? ''
  let needsOnboarding = false
  let isPublicOrder = false
  const items: OrderItemView[] = (order.items ?? []).map((item) => {
    const productId = relId(item.product) ?? ''
    const productObj =
      item.product && typeof item.product === 'object'
        ? (item.product as { file?: unknown; needsOnboarding?: boolean; accessLevel?: string })
        : null
    const hasFile = Boolean(productObj?.file)
    if (productObj?.needsOnboarding) needsOnboarding = true
    if (productObj?.accessLevel === 'public') isPublicOrder = true
    return {
      title: item.title ?? 'Item',
      amount: typeof item.amount === 'number' ? item.amount : 0,
      hasFile,
      downloadUrl: hasFile && productId ? orderDownloadUrl(order.orderRef, productId, token) : '#',
    }
  })
  return {
    orderRef: order.orderRef,
    currency: order.currency,
    total: order.total,
    email: buyerEmail(order),
    items,
    needsOnboarding,
    isPublicOrder,
  }
}

/**
 * Confirm a shop order against DPO and fulfil it. Idempotent and safe to call on
 * every visit to the return page (and on refresh): the receipt is sent, and the
 * order flipped to paid/delivered, ONLY on the first pending→paid transition.
 * Never throws — any failure surfaces as 'unconfirmed' so the buyer sees a
 * sensible message rather than an error page.
 */
export async function confirmAndFulfilOrder(orderRef: string): Promise<FulfilmentResult> {
  if (!orderRef) return { status: 'notfound' }

  let payload: Awaited<ReturnType<typeof getPayload>>
  try {
    payload = await getPayload({ config })
  } catch (error) {
    console.error('Fulfilment: failed to init Payload', error)
    return { status: 'unconfirmed' }
  }

  const loadOrder = async (): Promise<RawOrder | null> => {
    const res = await payload.find({
      collection: 'orders',
      where: { orderRef: { equals: orderRef } },
      limit: 1,
      depth: 1,
      overrideAccess: true,
    })
    return (res.docs[0] as unknown as RawOrder) ?? null
  }

  let order: RawOrder | null
  try {
    order = await loadOrder()
  } catch (error) {
    console.error(`Fulfilment: failed to load order ${orderRef}`, error)
    return { status: 'unconfirmed' }
  }
  if (!order) return { status: 'notfound' }

  // Already settled — show the outcome without re-verifying or re-emailing.
  if (order.paymentStatus === 'paid') return { status: 'paid', view: buildView(order) }
  if (order.paymentStatus === 'failed') return { status: 'failed' }

  if (!order.dpoToken) {
    console.error(`Fulfilment: order ${orderRef} has no DPO token to verify`)
    return { status: 'unconfirmed' }
  }

  const verification = await verifyToken(order.dpoToken)
  if (!verification.ok) {
    // Couldn't reach the gateway — leave the order pending; the buyer can refresh.
    return { status: 'unconfirmed' }
  }

  if (!verification.paid) {
    // Declined / cancelled / not completed — mark failed so they can retry cleanly.
    try {
      await payload.update({
        collection: 'orders',
        id: order.id,
        overrideAccess: true,
        data: { paymentStatus: 'failed' },
      })
    } catch (error) {
      console.error(`Fulfilment: failed to mark order ${orderRef} failed`, error)
    }
    return { status: 'failed' }
  }

  // Paid. Re-read to guard against a concurrent return-page hit double-processing.
  let fresh: RawOrder | null = order
  try {
    fresh = await loadOrder()
  } catch {
    fresh = order
  }
  if (!fresh) return { status: 'notfound' }
  if (fresh.paymentStatus === 'paid') return { status: 'paid', view: buildView(fresh) }

  // "Delivered" only when every item is a downloadable file the buyer already has;
  // any service item leaves the order awaiting the team's manual fulfilment.
  const view = buildView(fresh)
  const fulfilmentStatus =
    view.items.length > 0 && view.items.every((item) => item.hasFile) ? 'delivered' : 'awaiting'

  try {
    await payload.update({
      collection: 'orders',
      id: fresh.id,
      overrideAccess: true,
      data: { paymentStatus: 'paid', fulfilmentStatus },
    })
  } catch (error) {
    console.error(`Fulfilment: failed to mark order ${orderRef} paid`, error)
    // Payment is real but we couldn't record it — don't lose the sale.
    return { status: 'unconfirmed' }
  }

  // Send the buyer email once, best-effort — a failed email never fails the order.
  // Programme orders get the onboarding email (checklist + booking); public orders
  // get the details-form email (submit details → team review); everything else gets
  // the plain receipt. All carry the same order summary and any download links.
  if (view.email) {
    try {
      const sendBuyerEmail = view.needsOnboarding
        ? sendOnboardingEmail
        : view.isPublicOrder
          ? sendPublicDetailsEmail
          : sendOrderReceiptEmail
      const result = await sendBuyerEmail({
        to: view.email,
        firstName: partnerObj(fresh.partner)?.firstName,
        orderRef: view.orderRef,
        currency: view.currency,
        items: view.items,
        total: view.total,
      })
      if (!result.ok && !result.skipped) {
        console.error(`Fulfilment: buyer email failed for ${orderRef}: ${result.error}`)
      }
    } catch (error) {
      console.error(`Fulfilment: buyer email threw for ${orderRef}`, error)
    }
  } else {
    console.error(`Fulfilment: order ${orderRef} is paid but has no buyer email for a receipt`)
  }

  // Notify the fulfilment team (projects + finance), best-effort and independent
  // of the buyer receipt — neither failure should block the order or each other.
  try {
    const result = await sendOrderNotificationEmail({
      orderRef: view.orderRef,
      currency: view.currency,
      items: view.items.map((item) => ({ title: item.title, amount: item.amount })),
      total: view.total,
      buyerEmail: view.email,
      buyerName: partnerObj(fresh.partner)?.firstName ?? null,
      accountType: fresh.partner ? 'Partner' : 'Guest',
    })
    if (!result.ok && !result.skipped) {
      console.error(`Fulfilment: internal notification failed for ${orderRef}: ${result.error}`)
    }
  } catch (error) {
    console.error(`Fulfilment: internal notification threw for ${orderRef}`, error)
  }

  return { status: 'paid', view }
}

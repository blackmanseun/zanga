'use server'

import { randomBytes } from 'node:crypto'
import { headers as nextHeaders } from 'next/headers'
import { getPayload } from 'payload'
import config from '@payload-config'
import { createToken, isDpoConfigured, paymentRedirectUrl } from '@/lib/dpo'
import { currencyOptions } from '@/collections/shopFields'
import { isCurrencyEnabled } from '@/shop/currencies'
import type { Currency } from '@/components/shop/shopTypes'
import { siteUrl } from '@/lib/siteUrl'

export type CheckoutInput = {
  items: { productId: string }[]
  currency: string
  /** Required for guest checkout; ignored when a partner is logged in. */
  guestEmail?: string
  /**
   * Where DPO returns to. '/partners/shop' keeps signed-in partners inside the
   * dashboard; anything else falls back to the main site shop ('/shop').
   */
  returnBase?: string
}

export type CheckoutResult = { ok: true; redirectUrl: string } | { ok: false; error: string }

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const VALID_CURRENCIES: string[] = currencyOptions.map((c) => c.value)

type PriceRow = { currency?: string; amount?: number }
type ProductDoc = {
  id: string
  title: string
  active?: boolean
  accessLevel?: string
  prices?: PriceRow[]
}

const priceIn = (prices: PriceRow[] | undefined, currency: string): number | undefined =>
  prices?.find((p) => p.currency === currency && typeof p.amount === 'number')?.amount

/** Human-readable, unique-ish order reference, e.g. ZS-261207-7F3A9C. */
function makeOrderRef(): string {
  const d = new Date()
  const p = (n: number) => String(n).padStart(2, '0')
  const stamp = `${String(d.getFullYear()).slice(2)}${p(d.getMonth() + 1)}${p(d.getDate())}`
  return `ZS-${stamp}-${randomBytes(3).toString('hex').toUpperCase()}`
}

/**
 * Start a shop checkout: validate the cart, create a pending Order with
 * server-computed totals, and hand back a DPO hosted-payment URL to redirect to.
 *
 * Security: amounts are ALWAYS recomputed from the Products collection — the
 * client only sends product ids and the chosen currency, never prices. The order
 * is created with overrideAccess (the checkout is trusted server code), and
 * partner-only products require a logged-in, approved partner.
 */
export async function startCheckout(input: CheckoutInput): Promise<CheckoutResult> {
  // Fail fast if the gateway isn't set up, before creating an orphan order.
  if (!isDpoConfigured()) {
    return { ok: false, error: 'Online payment is not available right now. Please try again later.' }
  }

  const currencyInput = String(input?.currency || '').trim()
  // Must be a known currency AND one that is actually enabled for checkout (USD at
  // launch) — non-USD are greyed-out in the UI, enforced again here server-side.
  if (!VALID_CURRENCIES.includes(currencyInput) || !isCurrencyEnabled(currencyInput)) {
    return { ok: false, error: 'Please choose a valid currency.' }
  }
  // Safe after the whitelist check above; narrows string → the currency union.
  const currency = currencyInput as Currency

  // Only the portal base is honoured; everything else returns to the main shop.
  const returnBase = input?.returnBase === '/partners/shop' ? '/partners/shop' : '/shop'

  const ids = Array.from(new Set((input?.items ?? []).map((i) => String(i?.productId || '')).filter(Boolean)))
  if (ids.length === 0) {
    return { ok: false, error: 'Your cart is empty.' }
  }

  const payload = await getPayload({ config })

  // Resolve the buyer: a logged-in approved partner, or a guest with an email.
  const { user } = await payload.auth({ headers: await nextHeaders() })
  const isPartner = Boolean(user && user.collection === 'partners')
  const partner = isPartner ? (user as { id: string; email: string; status?: string }) : null
  const approvedPartner = Boolean(partner && partner.status === 'approved')

  let guestEmail: string | undefined
  if (!isPartner) {
    guestEmail = String(input?.guestEmail || '').trim().toLowerCase()
    if (!EMAIL_RE.test(guestEmail)) {
      return { ok: false, error: 'Please enter a valid email address to send your receipt and downloads to.' }
    }
  }

  // Load the products and recompute authoritative line items.
  let products: ProductDoc[]
  try {
    const res = await payload.find({
      collection: 'products',
      where: { id: { in: ids } },
      limit: ids.length,
      depth: 0,
      overrideAccess: true,
    })
    products = res.docs as unknown as ProductDoc[]
  } catch (error) {
    console.error('Checkout: failed to load products', error)
    return { ok: false, error: 'Something went wrong starting your checkout. Please try again.' }
  }

  const byId = new Map(products.map((p) => [String(p.id), p]))
  const items: { product: string; title: string; currency: Currency; amount: number }[] = []
  let total = 0

  for (const id of ids) {
    const product = byId.get(id)
    if (!product || product.active === false) {
      return { ok: false, error: 'One or more items are no longer available. Please review your cart.' }
    }
    if (product.accessLevel === 'partner-only' && !approvedPartner) {
      return {
        ok: false,
        error: 'Some items are available to approved partners only. Please sign in with a partner account.',
      }
    }
    const amount = priceIn(product.prices, currency)
    if (typeof amount !== 'number') {
      return {
        ok: false,
        error: `One or more items aren't priced in ${currency}. Switch currency or remove them to check out.`,
      }
    }
    items.push({ product: id, title: product.title, currency, amount })
    total += amount
  }

  // Create the pending order with a server-generated ref and guest access token.
  const orderRef = makeOrderRef()
  const accessToken = randomBytes(24).toString('hex')
  let orderId: string
  try {
    const order = await payload.create({
      collection: 'orders',
      overrideAccess: true,
      data: {
        orderRef,
        ...(partner ? { partner: partner.id } : {}),
        ...(guestEmail ? { guestEmail } : {}),
        items,
        currency,
        total,
        paymentStatus: 'pending',
        fulfilmentStatus: 'pending',
        accessToken,
      },
    })
    orderId = String(order.id)
  } catch (error) {
    console.error('Checkout: failed to create order', error)
    return { ok: false, error: 'Something went wrong starting your checkout. Please try again.' }
  }

  // Ask DPO for a payment token and build the redirect URL.
  const token = await createToken({
    amount: total,
    currency,
    companyRef: orderRef,
    serviceDescription: `Zanga Shop order ${orderRef} (${items.length} item${items.length === 1 ? '' : 's'})`,
    redirectUrl: `${siteUrl()}${returnBase}/checkout/return?order=${encodeURIComponent(orderRef)}`,
    backUrl: `${siteUrl()}${returnBase}/cart`,
    customerEmail: partner?.email || guestEmail,
  })

  if (!token.ok) {
    return { ok: false, error: token.error }
  }

  // Persist the token so the return handler can verify this exact transaction.
  try {
    await payload.update({
      collection: 'orders',
      id: orderId,
      overrideAccess: true,
      data: { dpoToken: token.transToken },
    })
  } catch (error) {
    console.error(`Checkout: failed to save DPO token on order ${orderRef}`, error)
    return { ok: false, error: 'Something went wrong starting your checkout. Please try again.' }
  }

  return { ok: true, redirectUrl: paymentRedirectUrl(token.transToken) }
}

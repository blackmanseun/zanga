/**
 * DPO (DirectPay Online) payment gateway client.
 *
 * DPO uses a redirect flow over an XML API:
 *   1. createToken — we send the amount/currency/refs, DPO returns a TransToken.
 *   2. We redirect the buyer to the hosted payment page for that token.
 *   3. DPO redirects the buyer back to our RedirectURL after payment.
 *   4. verifyToken — we confirm server-side that the token was actually paid
 *      before fulfilling the order (never trust the redirect alone).
 *
 * Plain fetch + hand-rolled XML, no dependency — mirrors the Odoo client.
 *
 * Configure via environment variables:
 *   DPO_COMPANY_TOKEN  the company token from the DPO account (required)
 *   DPO_SERVICE_TYPE   the numeric service type configured on the account (required)
 *   DPO_BASE_URL       optional API/host base (default https://secure.3gdirectpay.com)
 *
 * When the required vars are unset (e.g. local dev), isDpoConfigured() is false
 * and checkout reports that payment is unavailable rather than failing obscurely.
 */

const DEFAULT_BASE_URL = 'https://secure.3gdirectpay.com'

const companyToken = () => process.env.DPO_COMPANY_TOKEN?.trim()
const serviceType = () => process.env.DPO_SERVICE_TYPE?.trim()
const baseUrl = () => (process.env.DPO_BASE_URL?.trim() || DEFAULT_BASE_URL).replace(/\/+$/, '')

export const isDpoConfigured = (): boolean => Boolean(companyToken() && serviceType())

/* ------------------------------------------------------------------ *
 * XML helpers (minimal — DPO's payloads are flat and predictable)
 * ------------------------------------------------------------------ */

const escapeXml = (value: string) =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')

/** Read the text content of the first <tag>…</tag> in an XML string. */
function readTag(xml: string, tag: string): string | undefined {
  const match = new RegExp(`<${tag}>([\\s\\S]*?)</${tag}>`, 'i').exec(xml)
  return match ? match[1].trim() : undefined
}

/** DPO wants service dates as 'YYYY/MM/DD HH:mm'. */
function dpoDate(date = new Date()): string {
  const p = (n: number) => String(n).padStart(2, '0')
  return `${date.getFullYear()}/${p(date.getMonth() + 1)}/${p(date.getDate())} ${p(date.getHours())}:${p(date.getMinutes())}`
}

async function postXml(xml: string): Promise<string> {
  const response = await fetch(`${baseUrl()}/API/v6/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/xml' },
    body: xml,
  })
  if (!response.ok) {
    throw new Error(`DPO responded with HTTP ${response.status}`)
  }
  return response.text()
}

/* ------------------------------------------------------------------ *
 * createToken
 * ------------------------------------------------------------------ */

export type CreateTokenArgs = {
  /** Order total in the payment currency. */
  amount: number
  /** ISO currency code, e.g. 'ZMW' — must be enabled on the DPO account. */
  currency: string
  /** Our order reference (CompanyRef), echoed back by DPO. */
  companyRef: string
  /** Shown to the payer and in the DPO dashboard. */
  serviceDescription: string
  /** Where DPO sends the buyer after a completed payment. */
  redirectUrl: string
  /** Where DPO sends the buyer if they cancel / go back. */
  backUrl: string
  /** Optional: prefill the payer's email on the hosted page. */
  customerEmail?: string
  /** Payment time limit in hours before the token expires (default 24). */
  ptlHours?: number
}

export type CreateTokenResult =
  | { ok: true; transToken: string; transRef?: string }
  | { ok: false; error: string; resultCode?: string }

/**
 * Create a DPO transaction token for an order. Returns the token to redirect the
 * buyer with, or a friendly error. Never throws.
 */
export async function createToken(args: CreateTokenArgs): Promise<CreateTokenResult> {
  if (!isDpoConfigured()) {
    return { ok: false, error: 'DPO is not configured.' }
  }

  const amount = Number(args.amount).toFixed(2)
  const xml = `<?xml version="1.0" encoding="utf-8"?>
<API3G>
  <CompanyToken>${escapeXml(companyToken() as string)}</CompanyToken>
  <Request>createToken</Request>
  <Transaction>
    <PaymentAmount>${amount}</PaymentAmount>
    <PaymentCurrency>${escapeXml(args.currency)}</PaymentCurrency>
    <CompanyRef>${escapeXml(args.companyRef)}</CompanyRef>
    <RedirectURL>${escapeXml(args.redirectUrl)}</RedirectURL>
    <BackURL>${escapeXml(args.backUrl)}</BackURL>
    <CompanyRefUnique>1</CompanyRefUnique>
    <PTL>${Math.max(1, Math.round(args.ptlHours ?? 24))}</PTL>${
      args.customerEmail ? `\n    <customerEmail>${escapeXml(args.customerEmail)}</customerEmail>` : ''
    }
  </Transaction>
  <Services>
    <Service>
      <ServiceType>${escapeXml(serviceType() as string)}</ServiceType>
      <ServiceDescription>${escapeXml(args.serviceDescription)}</ServiceDescription>
      <ServiceDate>${dpoDate()}</ServiceDate>
    </Service>
  </Services>
</API3G>`

  let body: string
  try {
    body = await postXml(xml)
  } catch (error) {
    console.error('DPO createToken request failed', error)
    return { ok: false, error: 'Could not reach the payment gateway. Please try again.' }
  }

  const result = readTag(body, 'Result')
  if (result !== '000') {
    const explanation = readTag(body, 'ResultExplanation') || 'Unknown error'
    console.error(`DPO createToken failed: ${result} — ${explanation}`)
    return { ok: false, error: 'The payment could not be started. Please try again.', resultCode: result }
  }

  const transToken = readTag(body, 'TransToken')
  if (!transToken) {
    console.error('DPO createToken returned success but no TransToken', body)
    return { ok: false, error: 'The payment gateway returned an unexpected response.' }
  }

  return { ok: true, transToken, transRef: readTag(body, 'TransRef') }
}

/** The hosted payment page URL for a transaction token. */
export function paymentRedirectUrl(transToken: string): string {
  return `${baseUrl()}/payv3.php?ID=${encodeURIComponent(transToken)}`
}

/* ------------------------------------------------------------------ *
 * verifyToken (used by the checkout return handler in 5b)
 * ------------------------------------------------------------------ */

export type VerifyTokenResult = {
  /** Whether the request itself succeeded (not whether payment was made). */
  ok: boolean
  /** True only when DPO confirms the token was paid (Result 000). */
  paid: boolean
  resultCode?: string
  explanation?: string
  amount?: string
  currency?: string
  customerName?: string
  customerEmail?: string
}

/**
 * Confirm server-side whether a transaction token was paid. Call this from the
 * redirect-return handler before fulfilling an order. Never throws.
 */
export async function verifyToken(transToken: string): Promise<VerifyTokenResult> {
  if (!isDpoConfigured()) {
    return { ok: false, paid: false, explanation: 'DPO is not configured.' }
  }

  const xml = `<?xml version="1.0" encoding="utf-8"?>
<API3G>
  <CompanyToken>${escapeXml(companyToken() as string)}</CompanyToken>
  <Request>verifyToken</Request>
  <TransactionToken>${escapeXml(transToken)}</TransactionToken>
</API3G>`

  let body: string
  try {
    body = await postXml(xml)
  } catch (error) {
    console.error('DPO verifyToken request failed', error)
    return { ok: false, paid: false, explanation: 'Could not reach the payment gateway.' }
  }

  const resultCode = readTag(body, 'Result')
  return {
    ok: true,
    paid: resultCode === '000',
    resultCode,
    explanation: readTag(body, 'ResultExplanation'),
    amount: readTag(body, 'TransactionAmount'),
    currency: readTag(body, 'TransactionCurrency'),
    customerName: readTag(body, 'CustomerName'),
    customerEmail: readTag(body, 'CustomerEmail'),
  }
}

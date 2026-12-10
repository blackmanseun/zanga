import { createHmac, timingSafeEqual } from 'node:crypto'

/**
 * Short-lived, stateless unlock token for email-gated insight downloads. The
 * lead-capture server action mints one after a visitor submits the form; the
 * download route requires a valid token (or an entitled partner/admin) before
 * serving the file, so the file is not sitting at a guessable public URL.
 */

const TTL_MS = 30 * 60 * 1000 // 30 minutes — long enough to start the download.

const secret = () => process.env.PAYLOAD_SECRET || ''

const sign = (insightId: string, exp: number): string =>
  createHmac('sha256', secret()).update(`${insightId}.${exp}`).digest('hex')

/** Mint a token that unlocks this insight's download for a short window. */
export function mintInsightDownloadToken(insightId: string): string {
  const exp = Date.now() + TTL_MS
  return `${exp}.${sign(insightId, exp)}`
}

/** True only for a non-expired token that matches this insight. */
export function verifyInsightDownloadToken(insightId: string, token: string | null | undefined): boolean {
  if (!token || !secret()) return false
  const dot = token.indexOf('.')
  if (dot <= 0) return false
  const expStr = token.slice(0, dot)
  const mac = token.slice(dot + 1)
  const exp = Number(expStr)
  if (!mac || !Number.isFinite(exp) || Date.now() > exp) return false
  const expected = sign(insightId, exp)
  const a = Buffer.from(mac)
  const b = Buffer.from(expected)
  return a.length === b.length && timingSafeEqual(a, b)
}

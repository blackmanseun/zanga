import 'server-only'
import { createHmac, randomInt, timingSafeEqual } from 'node:crypto'

/**
 * Stateless email-verification for partner signup. When an applicant submits the
 * signup form we email them a short numeric code and hand the browser a signed
 * token. The token carries the whole (validated) signup payload plus a hash of the
 * code, signed with PAYLOAD_SECRET — so the pending account is only created once
 * the applicant proves they own the inbox by entering the code, and nothing is
 * stored server-side in the meantime. Mirrors the HMAC token in src/lib/insightGate.ts.
 */

const TTL_MS = 10 * 60 * 1000 // 10 minutes — long enough to fetch the code from email.
const CODE_LENGTH = 6

export type SignupPayload = {
  firstName: string
  lastName: string
  email: string
  phone?: string
  country?: string
  accountType: 'individual' | 'group'
  organisationName?: string
}

type TokenBody = SignupPayload & { exp: number; codeHash: string }

const secret = () => process.env.PAYLOAD_SECRET || ''

const hmac = (value: string): string => createHmac('sha256', secret()).update(value).digest('hex')

/** A code is bound to the email, so a token minted for one address can't verify another. */
const hashCode = (email: string, code: string): string => hmac(`${email.toLowerCase()}.${code}`)

const safeEqualHex = (a: string, b: string): boolean => {
  const bufA = Buffer.from(a)
  const bufB = Buffer.from(b)
  return bufA.length === bufB.length && timingSafeEqual(bufA, bufB)
}

/** A cryptographically-random, fixed-length numeric code (leading zeros kept). */
export function generateSignupCode(): string {
  const max = 10 ** CODE_LENGTH
  return String(randomInt(0, max)).padStart(CODE_LENGTH, '0')
}

/**
 * Mint a signed token for this signup payload and code. Returns the token (for the
 * browser) — the code is emailed separately and never travels in the token in the
 * clear (only its keyed hash is embedded).
 */
export function mintSignupToken(payload: SignupPayload, code: string): string {
  const body: TokenBody = {
    ...payload,
    exp: Date.now() + TTL_MS,
    codeHash: hashCode(payload.email, code),
  }
  const encoded = Buffer.from(JSON.stringify(body)).toString('base64url')
  return `${encoded}.${hmac(encoded)}`
}

/** Verify the token's signature and expiry, returning its body (never trust it unsigned). */
export function readSignupToken(token: string | null | undefined): TokenBody | null {
  if (!token || !secret()) return null
  const dot = token.lastIndexOf('.')
  if (dot <= 0) return null
  const encoded = token.slice(0, dot)
  const sig = token.slice(dot + 1)
  if (!sig || !safeEqualHex(sig, hmac(encoded))) return null
  try {
    const body = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as TokenBody
    if (!body || typeof body.exp !== 'number' || Date.now() > body.exp) return null
    return body
  } catch {
    return null
  }
}

/** True only for the exact code that was emailed for this token's email. */
export function verifySignupCode(body: TokenBody, code: string): boolean {
  const clean = (code || '').trim()
  if (clean.length !== CODE_LENGTH) return false
  return safeEqualHex(body.codeHash, hashCode(body.email, clean))
}

/** The plain signup fields carried by a verified token (no exp / codeHash). */
export function payloadFromToken(body: TokenBody): SignupPayload {
  const { firstName, lastName, email, phone, country, accountType, organisationName } = body
  return { firstName, lastName, email, phone, country, accountType, organisationName }
}

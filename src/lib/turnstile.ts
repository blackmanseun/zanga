import 'server-only'

/**
 * Cloudflare Turnstile server-side verification.
 *
 * The signup form renders a Turnstile widget (see TurnstileWidget.tsx) which puts
 * a token in the `cf-turnstile-response` field. The server verifies that token
 * with Cloudflare before trusting the submission.
 *
 * Configure via environment variables:
 *   NEXT_PUBLIC_TURNSTILE_SITE_KEY  the widget site key (client-visible)
 *   TURNSTILE_SECRET_KEY            the secret key (server-only)
 *
 * When TURNSTILE_SECRET_KEY is not set (e.g. local development) verification is
 * skipped and reported as passing, so the flow degrades gracefully — mirrors how
 * Brevo/Odoo are treated elsewhere.
 */

const VERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify'

/** The form field Turnstile populates with its token. */
export const TURNSTILE_FIELD = 'cf-turnstile-response'

export const isTurnstileConfigured = () => Boolean(process.env.TURNSTILE_SECRET_KEY)

/**
 * Verify a Turnstile token. Returns true when the token is valid, or when no
 * secret is configured (dev). Never throws — a network/API failure returns false.
 */
export async function verifyTurnstile(
  token: string | null | undefined,
  remoteIp?: string | null,
): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY
  if (!secret) {
    console.warn('Turnstile not configured; skipping CAPTCHA verification.')
    return true
  }
  if (!token) return false

  try {
    const body = new URLSearchParams()
    body.set('secret', secret)
    body.set('response', token)
    if (remoteIp) body.set('remoteip', remoteIp)

    const res = await fetch(VERIFY_URL, {
      method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
      body,
    })
    if (!res.ok) {
      console.error(`Turnstile siteverify HTTP ${res.status}`)
      return false
    }
    const data = (await res.json()) as { success?: boolean }
    return data.success === true
  } catch (error) {
    console.error('Turnstile verification failed', error)
    return false
  }
}

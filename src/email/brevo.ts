/**
 * Brevo transactional email — customer-facing mail for partner accounts and the
 * shop (activation links, password resets, approval notices, order receipts).
 *
 * Uses Brevo's transactional API over plain fetch — no dependency. Internal CRM
 * lead alerts stay on Odoo's mailer (see src/forms/odoo.ts); this is only for
 * mail sent TO partners and buyers.
 *
 * Configure via environment variables:
 *   BREVO_API_KEY     a Brevo (Sendinblue) v3 API key
 *   BREVO_FROM_EMAIL  the verified sender address
 *   BREVO_FROM_NAME   optional display name (default 'Zanga')
 *
 * When BREVO_API_KEY / BREVO_FROM_EMAIL are not set (e.g. local development),
 * sending is skipped and reported as not sent, so flows degrade gracefully.
 */

const BREVO_API_URL = 'https://api.brevo.com/v3/smtp/email'

const apiKey = () => process.env.BREVO_API_KEY
const fromEmail = () => process.env.BREVO_FROM_EMAIL
const fromName = () => process.env.BREVO_FROM_NAME || 'Zanga'

export const isEmailConfigured = () => Boolean(apiKey() && fromEmail())

export type SendEmailArgs = {
  /** One recipient, or several (e.g. an internal distribution list). */
  to: string | string[]
  subject: string
  html: string
  /** Optional plain-text fallback; derived from the HTML when omitted. */
  text?: string
}

export type SendEmailResult = { ok: true } | { ok: false; skipped?: boolean; error?: string }

const htmlToText = (html: string) =>
  html
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\s+/g, ' ')
    .trim()

/**
 * Send one transactional email through Brevo. Never throws: on a misconfiguration
 * or API failure it logs and returns a non-ok result, leaving it to the caller to
 * decide how to surface that (auth flows deliberately stay vague to avoid leaking
 * whether an address exists).
 */
export async function sendEmail({ to, subject, html, text }: SendEmailArgs): Promise<SendEmailResult> {
  const recipients = (Array.isArray(to) ? to : [to]).map((email) => email.trim()).filter(Boolean)
  const recipientLabel = recipients.join(', ')

  if (recipients.length === 0) {
    console.error(`Brevo: no recipient for "${subject}"; skipping.`)
    return { ok: false, skipped: true }
  }
  if (!isEmailConfigured()) {
    console.warn(`Brevo not configured; skipping email "${subject}" to ${recipientLabel}.`)
    return { ok: false, skipped: true }
  }

  try {
    const response = await fetch(BREVO_API_URL, {
      method: 'POST',
      headers: {
        'api-key': apiKey() as string,
        'content-type': 'application/json',
        accept: 'application/json',
      },
      body: JSON.stringify({
        sender: { email: fromEmail(), name: fromName() },
        to: recipients.map((email) => ({ email })),
        subject,
        htmlContent: html,
        textContent: text || htmlToText(html),
      }),
    })

    if (!response.ok) {
      const detail = await response.text().catch(() => '')
      console.error(`Brevo responded with HTTP ${response.status} for "${subject}" to ${recipientLabel}: ${detail}`)
      return { ok: false, error: `HTTP ${response.status}` }
    }

    return { ok: true }
  } catch (error) {
    console.error(`Failed to send Brevo email "${subject}" to ${recipientLabel}`, error)
    return { ok: false, error: error instanceof Error ? error.message : 'unknown error' }
  }
}

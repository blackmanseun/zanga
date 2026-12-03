/**
 * Branded HTML for the partner-account transactional emails, sent via Brevo.
 * Each helper builds the message and delegates to sendEmail().
 */
import { sendEmail, type SendEmailResult } from './brevo'

const BRAND = '#C65D3B' // terracotta
const INK = '#1f2937'
const MUTED = '#6b7280'

const escapeHtml = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

const button = (href: string, label: string) =>
  `<a href="${escapeHtml(href)}" style="display:inline-block;background:${BRAND};color:#ffffff;text-decoration:none;font-weight:700;font-size:15px;padding:13px 28px;border-radius:8px">${escapeHtml(label)}</a>`

/** Wrap body content in the shared email shell. */
function layout(bodyHtml: string): string {
  return `<div style="margin:0;padding:24px;background:#f5f3f0;font-family:Arial,Helvetica,sans-serif;color:${INK}">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;margin:0 auto;background:#ffffff;border-radius:12px;overflow:hidden;border:1px solid #ececec">
      <tr><td style="padding:28px 32px 8px">
        <div style="font-size:22px;font-weight:800;color:${INK};letter-spacing:-0.3px">Zanga</div>
      </td></tr>
      <tr><td style="padding:8px 32px 32px;font-size:15px;line-height:1.6">
        ${bodyHtml}
        <p style="margin:28px 0 0;font-size:12px;line-height:1.5;color:${MUTED}">
          If you didn't expect this email, you can safely ignore it.
        </p>
      </td></tr>
    </table>
    <p style="max-width:520px;margin:16px auto 0;font-size:11px;color:${MUTED};text-align:center">
      &copy; ${new Date().getFullYear()} Zanga. Lusaka, Zambia.
    </p>
  </div>`
}

const greeting = (firstName?: string) =>
  firstName ? `<p style="margin:0 0 16px">Hi ${escapeHtml(firstName)},</p>` : `<p style="margin:0 0 16px">Hello,</p>`

const fallbackLine = (link: string) =>
  `<p style="margin:20px 0 0;font-size:12px;color:${MUTED};word-break:break-all">
     Or paste this link into your browser:<br>${escapeHtml(link)}
   </p>`

/** New or migrated partner setting their password for the first time. */
export function sendActivationEmail(args: { to: string; firstName?: string; link: string }): Promise<SendEmailResult> {
  const body = `${greeting(args.firstName)}
    <p style="margin:0 0 20px">Your Zanga partner account is ready. Set your password to activate it and sign in.</p>
    ${button(args.link, 'Activate your account')}
    <p style="margin:20px 0 0;color:${MUTED};font-size:13px">This link can be used once and expires in 7 days.</p>
    ${fallbackLine(args.link)}`
  return sendEmail({ to: args.to, subject: 'Activate your Zanga partner account', html: layout(body) })
}

/** Partner-initiated password reset. */
export function sendResetEmail(args: { to: string; firstName?: string; link: string }): Promise<SendEmailResult> {
  const body = `${greeting(args.firstName)}
    <p style="margin:0 0 20px">We received a request to reset your Zanga partner password. Choose a new one below.</p>
    ${button(args.link, 'Reset your password')}
    <p style="margin:20px 0 0;color:${MUTED};font-size:13px">This link can be used once and expires in 1 hour. If you didn't request it, nothing will change.</p>
    ${fallbackLine(args.link)}`
  return sendEmail({ to: args.to, subject: 'Reset your Zanga partner password', html: layout(body) })
}

/** A pending self-signup has been approved by an admin. */
export function sendApprovalEmail(args: { to: string; firstName?: string; loginUrl: string }): Promise<SendEmailResult> {
  const body = `${greeting(args.firstName)}
    <p style="margin:0 0 20px">Good news — your Zanga partner account has been approved. You can now sign in and access partner resources and the shop.</p>
    ${button(args.loginUrl, 'Sign in')}`
  return sendEmail({ to: args.to, subject: 'Your Zanga partner account is approved', html: layout(body) })
}

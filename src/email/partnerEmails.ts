/**
 * Branded HTML for the partner-account transactional emails, sent via Brevo.
 * Each helper builds the message and delegates to sendEmail().
 */
import { sendEmail, type SendEmailResult } from './brevo'
import { siteUrl } from '../lib/siteUrl'
import { formatPrice } from '../components/shop/formatPrice'

const TERRACOTTA = '#C05A36'
const INK = '#2b2b2b'
const MUTED = '#8a8a8a'
const LOGO = 'https://res.cloudinary.com/xdufulll/image/upload/f_auto,q_auto,w_280/zanga-site/logo'

const escapeHtml = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

const button = (href: string, label: string) =>
  `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:4px auto"><tr><td style="border-radius:8px;background:${TERRACOTTA}">
     <a href="${escapeHtml(href)}" style="display:inline-block;color:#ffffff;text-decoration:none;font-weight:700;font-size:15px;line-height:1;padding:15px 30px;border-radius:8px">${escapeHtml(label)}</a>
   </td></tr></table>`

const greeting = (firstName?: string) =>
  `<p style="margin:0 0 16px;font-size:15px;color:${INK}">${firstName ? `Hi ${escapeHtml(firstName)},` : 'Hello,'}</p>`

const para = (html: string) => `<p style="margin:0 0 20px;font-size:15px;line-height:1.65;color:${INK}">${html}</p>`

const fallbackLine = (link: string) =>
  `<p style="margin:24px 0 0;font-size:12px;line-height:1.5;color:${MUTED};word-break:break-all">
     Or paste this link into your browser:<br><span style="color:${TERRACOTTA}">${escapeHtml(link)}</span>
   </p>`

/** Wrap the message content in the shared, logo-headed email shell. */
function layout(contentHtml: string, preheader: string): string {
  return `<!DOCTYPE html>
  <html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
  <body style="margin:0;padding:0;background:#f4f1ee">
    <div style="display:none;max-height:0;overflow:hidden;opacity:0">${escapeHtml(preheader)}</div>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f4f1ee;padding:28px 12px">
      <tr><td align="center">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#ffffff;border:1px solid #ececec;border-radius:14px;overflow:hidden">
          <tr><td style="height:5px;background:${TERRACOTTA}"></td></tr>
          <tr><td align="center" style="padding:32px 32px 8px">
            <img src="${LOGO}" width="92" alt="Zanga" style="display:block;width:92px;height:auto;border:0">
          </td></tr>
          <tr><td style="padding:12px 36px 36px;font-family:Arial,Helvetica,sans-serif">
            ${contentHtml}
            <p style="margin:28px 0 0;font-size:12px;line-height:1.5;color:${MUTED}">
              If you didn't expect this email, you can safely ignore it.
            </p>
          </td></tr>
        </table>
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px">
          <tr><td align="center" style="padding:18px 16px;font-family:Arial,Helvetica,sans-serif;font-size:11px;color:${MUTED}">
            <a href="${siteUrl()}" style="color:${MUTED};text-decoration:none">zangametrics.com</a>
            &nbsp;·&nbsp; &copy; ${new Date().getFullYear()} Zanga &nbsp;·&nbsp; Lusaka, Zambia
          </td></tr>
        </table>
      </td></tr>
    </table>
  </body></html>`
}

const heading = (text: string) =>
  `<h1 style="margin:0 0 14px;font-size:21px;line-height:1.3;color:${INK};font-family:Arial,Helvetica,sans-serif">${escapeHtml(text)}</h1>`

/** New or migrated partner setting their password for the first time. */
export function sendActivationEmail(args: { to: string; firstName?: string; link: string }): Promise<SendEmailResult> {
  const content = `${heading('Activate your partner account')}${greeting(args.firstName)}
    ${para('Your Zanga partner account is ready. Set your password to activate it and sign in.')}
    ${button(args.link, 'Activate your account')}
    ${para(`<span style="font-size:13px;color:${MUTED}">This link can be used once and expires in 7 days.</span>`)}
    ${fallbackLine(args.link)}`
  return sendEmail({
    to: args.to,
    subject: 'Activate your Zanga partner account',
    html: layout(content, 'Set your password to activate your Zanga partner account.'),
  })
}

/** Partner-initiated password reset. */
export function sendResetEmail(args: { to: string; firstName?: string; link: string }): Promise<SendEmailResult> {
  const content = `${heading('Reset your password')}${greeting(args.firstName)}
    ${para('We received a request to reset your Zanga partner password. Choose a new one below.')}
    ${button(args.link, 'Reset your password')}
    ${para(`<span style="font-size:13px;color:${MUTED}">This link can be used once and expires in 1 hour. If you didn't request it, nothing will change.</span>`)}
    ${fallbackLine(args.link)}`
  return sendEmail({
    to: args.to,
    subject: 'Reset your Zanga partner password',
    html: layout(content, 'Choose a new password for your Zanga partner account.'),
  })
}

/** A pending self-signup has been approved by an admin. */
export function sendApprovalEmail(args: { to: string; firstName?: string; loginUrl: string }): Promise<SendEmailResult> {
  const content = `${heading('Your account is approved')}${greeting(args.firstName)}
    ${para('Good news — your Zanga partner account has been approved. You can now sign in and access partner resources and the shop.')}
    ${button(args.loginUrl, 'Sign in')}`
  return sendEmail({
    to: args.to,
    subject: 'Your Zanga partner account is approved',
    html: layout(content, 'Your Zanga partner account has been approved — sign in now.'),
  })
}

export type ReceiptItem = { title: string; amount: number; downloadUrl: string }

/** Order confirmation + download links, sent after a verified shop payment. */
export function sendOrderReceiptEmail(args: {
  to: string
  firstName?: string
  orderRef: string
  currency: string
  items: ReceiptItem[]
  total: number
}): Promise<SendEmailResult> {
  const rows = args.items
    .map(
      (item) => `
        <tr>
          <td style="padding:12px 0;border-bottom:1px solid #ececec;font-size:14px;color:${INK}">
            ${escapeHtml(item.title)}<br>
            <a href="${escapeHtml(item.downloadUrl)}" style="font-size:13px;color:${TERRACOTTA};text-decoration:none;font-weight:600">Download →</a>
          </td>
          <td style="padding:12px 0;border-bottom:1px solid #ececec;font-size:14px;color:${INK};text-align:right;white-space:nowrap">
            ${escapeHtml(formatPrice(item.amount, args.currency))}
          </td>
        </tr>`,
    )
    .join('')

  const table = `
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:8px 0 4px">
      ${rows}
      <tr>
        <td style="padding:14px 0 0;font-size:15px;color:${INK};font-weight:700">Total</td>
        <td style="padding:14px 0 0;font-size:15px;color:${INK};font-weight:700;text-align:right;white-space:nowrap">
          ${escapeHtml(formatPrice(args.total, args.currency))}
        </td>
      </tr>
    </table>`

  const content = `${heading('Thank you for your order')}${greeting(args.firstName)}
    ${para(`Your payment for order <strong>${escapeHtml(args.orderRef)}</strong> is confirmed. Your downloads are ready below.`)}
    ${table}
    ${para(`<span style="font-size:13px;color:${MUTED}">Keep this email — the links above let you re-download your files at any time.</span>`)}`

  return sendEmail({
    to: args.to,
    subject: `Your Zanga order ${args.orderRef} — download links`,
    html: layout(content, `Your Zanga order ${args.orderRef} is confirmed. Download your files.`),
  })
}

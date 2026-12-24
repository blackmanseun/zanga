/**
 * Branded HTML for the partner-account transactional emails, sent via Brevo.
 * Each helper builds the message and delegates to sendEmail().
 */
import { sendEmail, type SendEmailResult } from './brevo'
import { siteUrl } from '../lib/siteUrl'
import { formatPrice } from '../components/shop/formatPrice'
import {
  onboardingLinks,
  ONBOARDING_SETUP_WINDOW,
  publicDetailsFormUrl,
  PUBLIC_DETAILS_REVIEW_WINDOW,
} from '../shop/onboarding'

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

const subheading = (text: string) =>
  `<p style="margin:24px 0 8px;font-size:13px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:${TERRACOTTA}">${escapeHtml(text)}</p>`

/** New or migrated partner setting their password for the first time. */
export function sendActivationEmail(args: {
  to: string
  firstName?: string
  link: string
  /** Set for organization (group) accounts, so the email reads as one. */
  organisationName?: string
}): Promise<SendEmailResult> {
  const orgName = args.organisationName?.trim()
  const isOrg = Boolean(orgName)
  const title = isOrg ? 'Activate your organization account' : 'Activate your partner account'
  const intro = isOrg
    ? `Your Zanga partner account for <strong>${escapeHtml(orgName as string)}</strong> is ready. Set your password to activate it and sign in.`
    : 'Your Zanga partner account is ready. Set your password to activate it and sign in.'
  const content = `${heading(title)}${greeting(args.firstName)}
    ${para(intro)}
    ${button(args.link, 'Activate your account')}
    ${para(`<span style="font-size:13px;color:${MUTED}">This link can be used once and expires in 7 days.</span>`)}
    ${fallbackLine(args.link)}`
  return sendEmail({
    to: args.to,
    subject: isOrg ? 'Activate your Zanga organization account' : 'Activate your Zanga partner account',
    html: layout(
      content,
      isOrg
        ? 'Set your password to activate your Zanga organization account.'
        : 'Set your password to activate your Zanga partner account.',
    ),
  })
}

/**
 * Email-verification code sent during partner signup, before the pending account
 * is created. The applicant enters the code to confirm they own the inbox.
 */
export function sendSignupCodeEmail(args: {
  to: string
  firstName?: string
  code: string
}): Promise<SendEmailResult> {
  const codeBlock = `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:8px auto 4px"><tr>
     <td style="border:1px solid #ececec;border-radius:10px;background:#faf8f6;padding:16px 28px;font-family:'Courier New',Courier,monospace;font-size:30px;font-weight:700;letter-spacing:10px;color:${INK}">${escapeHtml(
       args.code,
     )}</td>
   </tr></table>`
  const content = `${heading('Confirm your email')}${greeting(args.firstName)}
    ${para('Use this code to finish creating your Zanga partner account:')}
    ${codeBlock}
    ${para(`<span style="font-size:13px;color:${MUTED}">This code expires in 10 minutes. If you didn't start a signup, you can ignore this email.</span>`)}`
  return sendEmail({
    to: args.to,
    subject: `Your Zanga verification code is ${args.code}`,
    html: layout(content, 'Your Zanga partner signup verification code.'),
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

export type ReceiptItem = { title: string; amount: number; downloadUrl: string; hasFile?: boolean }

/** Internal address(es) notified of every paid order, for fulfilment. */
export const orderNotificationRecipients = (): string[] =>
  (process.env.ORDER_NOTIFICATION_EMAILS || 'projects@zangametrics.com,finance@zangametrics.com')
    .split(',')
    .map((email) => email.trim())
    .filter(Boolean)

/** Order confirmation, sent to the buyer after a verified shop payment. */
export function sendOrderReceiptEmail(args: {
  to: string
  firstName?: string
  orderRef: string
  currency: string
  items: ReceiptItem[]
  total: number
}): Promise<SendEmailResult> {
  const anyDownloads = args.items.some((item) => item.hasFile)

  const rows = args.items
    .map(
      (item) => `
        <tr>
          <td style="padding:12px 0;border-bottom:1px solid #ececec;font-size:14px;color:${INK}">
            ${escapeHtml(item.title)}${
              item.hasFile
                ? `<br><a href="${escapeHtml(item.downloadUrl)}" style="font-size:13px;color:${TERRACOTTA};text-decoration:none;font-weight:600">Download →</a>`
                : ''
            }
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

  const nextSteps = para(
    'Our team has been notified of your order and will be in touch to arrange delivery and next steps. ' +
      'If you have any questions, email <a href="mailto:projects@zangametrics.com" style="color:' +
      TERRACOTTA +
      ';text-decoration:none">projects@zangametrics.com</a> and quote your reference.',
  )

  const content = `${heading('Thank you for your order')}${greeting(args.firstName)}
    ${para(`Your payment for order <strong>${escapeHtml(args.orderRef)}</strong> is confirmed. Here is a summary of your order.`)}
    ${table}
    ${nextSteps}
    ${
      anyDownloads
        ? para(`<span style="font-size:13px;color:${MUTED}">Keep this email — the download links above let you access your files at any time.</span>`)
        : ''
    }`

  return sendEmail({
    to: args.to,
    subject: `Your Zanga order ${args.orderRef} is confirmed`,
    html: layout(content, `Your Zanga order ${args.orderRef} is confirmed.`),
  })
}

/**
 * Programme onboarding email, sent to the buyer after a verified payment INSTEAD
 * of the plain receipt when the order contains a product flagged `needsOnboarding`.
 * Confirms the order and asks the buyer (a coach/partner running the programme for
 * their participants) to complete the pre-setup checklist so Zanga can build the
 * cohort. Mirrors the client's "Assessment Programme Setup" template.
 */
export function sendOnboardingEmail(args: {
  to: string
  firstName?: string
  orderRef: string
  currency: string
  items: ReceiptItem[]
  total: number
}): Promise<SendEmailResult> {
  const { checklistUrl, bookingUrl, supportEmail, supportPhone } = onboardingLinks

  const rows = args.items
    .map(
      (item) => `
        <tr>
          <td style="padding:12px 0;border-bottom:1px solid #ececec;font-size:14px;color:${INK}">
            ${escapeHtml(item.title)}${
              item.hasFile
                ? `<br><a href="${escapeHtml(item.downloadUrl)}" style="font-size:13px;color:${TERRACOTTA};text-decoration:none;font-weight:600">Download →</a>`
                : ''
            }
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
        <td style="padding:14px 0 0;font-size:15px;color:${INK};font-weight:700">Total paid</td>
        <td style="padding:14px 0 0;font-size:15px;color:${INK};font-weight:700;text-align:right;white-space:nowrap">
          ${escapeHtml(formatPrice(args.total, args.currency))}
        </td>
      </tr>
    </table>`

  const content = `${heading('Your order is confirmed — one quick step to set up')}${greeting(args.firstName)}
    ${para(`Your payment for order <strong>${escapeHtml(args.orderRef)}</strong> is confirmed. Thank you for choosing Zanga Metrics.`)}
    ${subheading('Order summary')}
    ${table}
    ${subheading('Pre-setup checklist')}
    ${para('To prepare the rollout of your assessment programme, please complete the checklist below so we have everything we need to set you up.')}
    ${button(checklistUrl, 'Complete the checklist')}
    ${subheading('Roles and responsibilities')}
    ${para('As the main contact point with your client, you lead communication with the client and participants, and ensure the cohorts complete the required assessments on time. Our role is to support you with the technical backend — the platform and the resources to run a successful programme. If any of your end users have technical questions, you are welcome to direct them to our Support Desk.')}
    ${subheading('Next steps')}
    ${para(`Once we receive your checklist, we set up your cohort on the assessment platform and provide you with resources for monitoring and reporting. This usually takes ${escapeHtml(ONBOARDING_SETUP_WINDOW)}.`)}
    ${subheading('Ongoing support')}
    ${para('Have questions or hit a challenge along the way? Book a call with our support team, or reach us directly.')}
    ${button(bookingUrl, 'Schedule a call')}
    ${para(
      `<span style="font-size:13px;color:${MUTED}">Email <a href="mailto:${escapeHtml(supportEmail)}" style="color:${TERRACOTTA};text-decoration:none">${escapeHtml(supportEmail)}</a> &nbsp;·&nbsp; Phone / WhatsApp <a href="tel:${escapeHtml(supportPhone.replace(/[^+\d]/g, ''))}" style="color:${TERRACOTTA};text-decoration:none">${escapeHtml(supportPhone)}</a></span>`,
    )}`

  return sendEmail({
    to: args.to,
    subject: `Action required: set up your Zanga programme (order ${args.orderRef})`,
    html: layout(content, `Your Zanga order ${args.orderRef} is confirmed — complete your setup checklist.`),
  })
}

/**
 * Public-product details email, sent to the buyer after a verified payment INSTEAD
 * of the plain receipt when the order contains a public product. Confirms the order
 * and asks the buyer to submit the required information via the Zoho form so the team
 * can process it and feed back within the review window. Mirrors the client's
 * "Thank You for Your Purchase — Let's Get You Started" template.
 */
export function sendPublicDetailsEmail(args: {
  to: string
  firstName?: string
  orderRef: string
  currency: string
  items: ReceiptItem[]
  total: number
}): Promise<SendEmailResult> {
  const { supportEmail, supportPhone } = onboardingLinks
  const anyDownloads = args.items.some((item) => item.hasFile)

  const rows = args.items
    .map(
      (item) => `
        <tr>
          <td style="padding:12px 0;border-bottom:1px solid #ececec;font-size:14px;color:${INK}">
            ${escapeHtml(item.title)}${
              item.hasFile
                ? `<br><a href="${escapeHtml(item.downloadUrl)}" style="font-size:13px;color:${TERRACOTTA};text-decoration:none;font-weight:600">Download →</a>`
                : ''
            }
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
        <td style="padding:14px 0 0;font-size:15px;color:${INK};font-weight:700">Total paid</td>
        <td style="padding:14px 0 0;font-size:15px;color:${INK};font-weight:700;text-align:right;white-space:nowrap">
          ${escapeHtml(formatPrice(args.total, args.currency))}
        </td>
      </tr>
    </table>`

  const content = `${heading("Thank you for your purchase — let's get you started")}${greeting(args.firstName)}
    ${para(`Thank you for choosing Zanga African Metrics. Your payment for order <strong>${escapeHtml(args.orderRef)}</strong> is confirmed.`)}
    ${subheading('Order summary')}
    ${table}
    ${subheading('One quick step')}
    ${para('To help us process your order, please complete the short form below with the required information.')}
    ${button(publicDetailsFormUrl, 'Submit your details')}
    ${para(`Once your details have been submitted, our team will review the information and provide feedback within ${escapeHtml(PUBLIC_DETAILS_REVIEW_WINDOW)}.`)}
    ${
      anyDownloads
        ? para(`<span style="font-size:13px;color:${MUTED}">Keep this email — the download links above let you access your files at any time.</span>`)
        : ''
    }
    ${subheading('Need assistance?')}
    ${para(
      `<span style="font-size:13px;color:${MUTED}">Contact us at <a href="mailto:${escapeHtml(supportEmail)}" style="color:${TERRACOTTA};text-decoration:none">${escapeHtml(supportEmail)}</a> &nbsp;·&nbsp; Phone / WhatsApp <a href="tel:${escapeHtml(supportPhone.replace(/[^+\d]/g, ''))}" style="color:${TERRACOTTA};text-decoration:none">${escapeHtml(supportPhone)}</a></span>`,
    )}`

  return sendEmail({
    to: args.to,
    subject: `Thank you for your Zanga order ${args.orderRef} — one quick step`,
    html: layout(content, `Your Zanga order ${args.orderRef} is confirmed — submit your details so we can get started.`),
  })
}

export type OrderNotificationItem = { title: string; amount: number }

/**
 * Internal fulfilment alert, sent to the Zanga team (projects + finance) for
 * every paid order so they can deliver it. Never shown to the buyer.
 */
export function sendOrderNotificationEmail(args: {
  orderRef: string
  currency: string
  items: OrderNotificationItem[]
  total: number
  buyerEmail: string | null
  buyerName?: string | null
  accountType: 'Partner' | 'Guest'
}): Promise<SendEmailResult> {
  const rows = args.items
    .map(
      (item) => `
        <tr>
          <td style="padding:10px 0;border-bottom:1px solid #ececec;font-size:14px;color:${INK}">${escapeHtml(item.title)}</td>
          <td style="padding:10px 0;border-bottom:1px solid #ececec;font-size:14px;color:${INK};text-align:right;white-space:nowrap">
            ${escapeHtml(formatPrice(item.amount, args.currency))}
          </td>
        </tr>`,
    )
    .join('')

  const detail = (label: string, value: string) =>
    `<tr>
       <td style="padding:4px 0;font-size:13px;color:${MUTED};width:120px">${escapeHtml(label)}</td>
       <td style="padding:4px 0;font-size:13px;color:${INK};font-weight:600">${escapeHtml(value)}</td>
     </tr>`

  const content = `${heading(`New order ${args.orderRef}`)}
    ${para('A shop order has been paid and is ready for fulfilment.')}
    <table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 0 18px">
      ${detail('Reference', args.orderRef)}
      ${detail('Account', args.accountType)}
      ${detail('Buyer', args.buyerName || '—')}
      ${detail('Email', args.buyerEmail || '—')}
    </table>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0">
      ${rows}
      <tr>
        <td style="padding:14px 0 0;font-size:15px;color:${INK};font-weight:700">Total</td>
        <td style="padding:14px 0 0;font-size:15px;color:${INK};font-weight:700;text-align:right;white-space:nowrap">
          ${escapeHtml(formatPrice(args.total, args.currency))}
        </td>
      </tr>
    </table>`

  return sendEmail({
    to: orderNotificationRecipients(),
    subject: `New Zanga order ${args.orderRef} — ${formatPrice(args.total, args.currency)}`,
    html: layout(content, `New paid order ${args.orderRef} for fulfilment.`),
  })
}

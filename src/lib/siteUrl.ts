/**
 * The canonical public site URL, used for links in customer-facing emails
 * (activation, reset, approval). This is deliberately separate from
 * NEXT_PUBLIC_SERVER_URL — the dev server runs on localhost, but email links
 * should always point at the live site. Override with NEXT_PUBLIC_SITE_URL
 * (e.g. set it to http://localhost:3000 when testing the reset flow locally).
 */
export const siteUrl = () =>
  (process.env.NEXT_PUBLIC_SITE_URL || 'https://www.zangametrics.com').replace(/\/$/, '')

export const partnerUrl = (path: string) => `${siteUrl()}${path.startsWith('/') ? path : `/${path}`}`

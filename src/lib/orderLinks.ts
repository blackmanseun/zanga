import { siteUrl } from './siteUrl'

/**
 * Absolute URL a buyer uses to download one purchased product's file. The
 * accessToken is the order's secret, so the link works from an emailed receipt
 * without the buyer being logged in (guest checkout), while still being tied to
 * a single, paid order. See the route at /shop/orders/[orderRef]/download/[productId].
 */
export function orderDownloadUrl(orderRef: string, productId: string, accessToken: string): string {
  const query = new URLSearchParams({ token: accessToken }).toString()
  return `${siteUrl()}/shop/orders/${encodeURIComponent(orderRef)}/download/${encodeURIComponent(
    productId,
  )}?${query}`
}

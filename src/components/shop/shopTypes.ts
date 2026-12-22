/** Shared shop/cart types used across the shop UI and the (future) checkout. */

export type PriceRow = { currency: string; amount: number }

/** A product as handed from the server to the client shop UI. */
export type ShopProduct = {
  id: string
  title: string
  /** Rendered plain-text excerpt for cards; full rich text lives on the detail page. */
  excerpt?: string | null
  accessLevel: 'public' | 'partner-only' | string
  category?: string | null
  prices: PriceRow[]
  /** Cover image URL (uploaded or auto-generated branded cover); null when none. */
  image?: string | null
}

/** Pull the URL off a populated media upload (depth >= 1), or null. */
export function mediaUrl(m: unknown): string | null {
  if (m && typeof m === 'object' && 'url' in m) {
    const u = (m as { url?: unknown }).url
    return typeof u === 'string' && u ? u : null
  }
  return null
}

/** A line in the cart. Digital goods, so quantity is always 1. */
export type CartItem = {
  productId: string
  title: string
  category?: string | null
  /** Snapshot of the product's full price list, so the cart can re-price when the currency changes. */
  prices: PriceRow[]
}

// The currency list, enablement and metadata live in one place (the 2027 spec).
export {
  CURRENCY_INFO,
  ENABLED_CURRENCIES,
  DEFAULT_CURRENCY,
  isCurrencyEnabled,
  type CurrencyInfo,
  type Currency,
} from '@/shop/currencies'
import { CURRENCY_CODES } from '@/shop/currencies'

/** The currencies shown in the selector (all 13 launch currencies). */
export const CURRENCIES = CURRENCY_CODES

/** The amount for a currency, or undefined when the product isn't priced in it. */
export function amountIn(prices: PriceRow[], currency: string): number | undefined {
  return prices.find((p) => p.currency === currency)?.amount
}

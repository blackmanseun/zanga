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
}

/** A line in the cart. Digital goods, so quantity is always 1. */
export type CartItem = {
  productId: string
  title: string
  category?: string | null
  /** Snapshot of the product's full price list, so the cart can re-price when the currency changes. */
  prices: PriceRow[]
}

/** The currencies shown in the selector, mirroring src/collections/shopFields.ts. */
export const CURRENCIES = ['USD', 'ZMW', 'AED', 'UGX', 'KES', 'GBP', 'EUR'] as const
export type Currency = (typeof CURRENCIES)[number]

/**
 * Currencies that can actually be selected and charged at launch. The others are
 * shown greyed-out ("coming soon") until the client supplies local prices and the
 * DPO account has them enabled. Keep this in step with the DPO-enabled currencies.
 */
export const ENABLED_CURRENCIES: readonly Currency[] = ['USD']

export function isCurrencyEnabled(c: string): c is Currency {
  return (ENABLED_CURRENCIES as readonly string[]).includes(c)
}

export const DEFAULT_CURRENCY: Currency = 'USD'

/** The amount for a currency, or undefined when the product isn't priced in it. */
export function amountIn(prices: PriceRow[], currency: string): number | undefined {
  return prices.find((p) => p.currency === currency)?.amount
}

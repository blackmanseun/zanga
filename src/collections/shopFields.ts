/** Shared option sets for the partner / resources / shop collections. */

import { CURRENCY_INFO } from '@/shop/currencies'

/**
 * Launch currencies — the 2027 spec's 13, derived from the single source of truth
 * in src/shop/currencies.ts. Non-USD are greyed-out in the shop until local prices
 * and DPO support are ready.
 */
export const currencyOptions = CURRENCY_INFO.map((c) => ({ label: c.code, value: c.code }))

/** Visibility tiers. Partner-only records are never returned to non-partners. */
export const accessLevelOptions = [
  { label: 'Public', value: 'public' },
  { label: 'Partner only', value: 'partner-only' },
]

/** Shop product categories. The 2027 catalogue groups products into three. */
export const productCategoryOptions = [
  { label: 'Assessments', value: 'Assessments' },
  { label: 'Training', value: 'Training' },
  { label: 'Support Services', value: 'Support Services' },
]

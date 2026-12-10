/** Shared option sets for the partner / resources / shop collections. */

/** Launch currencies. Confirm against the currencies enabled on the DPO account. */
export const currencyOptions = [
  { label: 'ZMW', value: 'ZMW' },
  { label: 'USD', value: 'USD' },
  { label: 'AED', value: 'AED' },
  { label: 'UGX', value: 'UGX' },
  { label: 'KES', value: 'KES' },
  { label: 'GBP', value: 'GBP' },
  { label: 'EUR', value: 'EUR' },
]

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

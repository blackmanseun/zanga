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

/** Shop product categories (placeholder set — refine with the client's catalogue). */
export const productCategoryOptions = [
  { label: 'Reports & Research', value: 'Reports & Research' },
  { label: 'Toolkits', value: 'Toolkits' },
  { label: 'Templates', value: 'Templates' },
  { label: 'Guides & Playbooks', value: 'Guides & Playbooks' },
  { label: 'Assessments', value: 'Assessments' },
]

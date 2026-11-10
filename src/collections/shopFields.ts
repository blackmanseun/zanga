/** Shared option sets for the partner / resources / shop collections. */

/** Launch currencies. Confirm against the currencies enabled on the DPO account. */
export const currencyOptions = [
  { label: 'USD', value: 'USD' },
  { label: 'ZMW', value: 'ZMW' },
]

/** Visibility tiers. Partner-only records are never returned to non-partners. */
export const accessLevelOptions = [
  { label: 'Public', value: 'public' },
  { label: 'Partner only', value: 'partner-only' },
]

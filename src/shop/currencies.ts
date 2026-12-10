/**
 * The 2027 launch currencies with their market and payment methods, from the
 * client's "Currencies and payment methods" spec. This is the single source of
 * truth for the currency list — both the shop UI (src/components/shop/shopTypes.ts)
 * and the Payload admin selects (src/collections/shopFields.ts) derive from it.
 *
 * USD is the default list currency and the only one enabled at launch; the other
 * twelve are shown greyed-out ("soon") until the client supplies local prices and
 * the DPO account has them enabled. `methods` is reference data for a future
 * payment-options display and is not yet surfaced in the UI.
 */

export type CurrencyInfo = {
  code: string
  /** Full currency name, e.g. "US dollar". */
  label: string
  /** Country or market this currency serves. */
  market: string
  /** Payment methods available in this market. */
  methods: readonly string[]
}

export const CURRENCY_INFO = [
  { code: 'USD', label: 'US dollar', market: 'International (default price currency)', methods: ['Card', 'Bank transfer'] },
  { code: 'EUR', label: 'Euro', market: 'Europe', methods: ['Card', 'Bank transfer'] },
  { code: 'GBP', label: 'Pound sterling', market: 'United Kingdom', methods: ['Card', 'Bank transfer'] },
  { code: 'ZMW', label: 'Zambian kwacha', market: 'Zambia', methods: ['Card', 'MTN MoMo', 'Airtel Money', 'Zamtel Kwacha'] },
  { code: 'ZAR', label: 'South African rand', market: 'South Africa, Eswatini, Lesotho, Namibia', methods: ['Card', 'Instant EFT'] },
  { code: 'NGN', label: 'Nigerian naira', market: 'Nigeria', methods: ['Card', 'Bank transfer', 'USSD'] },
  { code: 'KES', label: 'Kenyan shilling', market: 'Kenya', methods: ['Card', 'M-Pesa', 'Airtel Money'] },
  { code: 'UGX', label: 'Ugandan shilling', market: 'Uganda', methods: ['Card', 'MTN MoMo', 'Airtel Money'] },
  { code: 'TZS', label: 'Tanzanian shilling', market: 'Tanzania', methods: ['Card', 'M-Pesa', 'Airtel Money', 'Mixx by Yas'] },
  { code: 'RWF', label: 'Rwandan franc', market: 'Rwanda', methods: ['Card', 'MTN MoMo', 'Airtel Money'] },
  { code: 'GHS', label: 'Ghanaian cedi', market: 'Ghana', methods: ['Card', 'MTN MoMo', 'Telecel Cash', 'AirtelTigo Money'] },
  { code: 'MWK', label: 'Malawian kwacha', market: 'Malawi', methods: ['Card', 'Airtel Money', 'TNM Mpamba'] },
  { code: 'XOF', label: 'West African CFA franc', market: "Côte d'Ivoire, Senegal and six other countries", methods: ['Card', 'Orange Money', 'MTN MoMo', 'Wave'] },
] as const satisfies readonly CurrencyInfo[]

export type Currency = (typeof CURRENCY_INFO)[number]['code']

/** All launch currency codes, USD first. */
export const CURRENCY_CODES: readonly Currency[] = CURRENCY_INFO.map((c) => c.code)

/**
 * Currencies that can actually be selected and charged at launch. Keep this in
 * step with the currencies enabled on the DPO account.
 */
export const ENABLED_CURRENCIES: readonly Currency[] = ['USD']

export const DEFAULT_CURRENCY: Currency = 'USD'

export function isCurrencyEnabled(c: string): c is Currency {
  return (ENABLED_CURRENCIES as readonly string[]).includes(c)
}

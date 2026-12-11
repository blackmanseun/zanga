/**
 * Post-purchase onboarding assets for assessment-programme products.
 *
 * When an order contains a product flagged `needsOnboarding`, the buyer (a coach
 * or partner who will run the programme for their own participants) is sent the
 * onboarding email and shown the onboarding steps on the order-confirmation page:
 * a pre-setup checklist to complete, a link to book a call, and support contacts.
 *
 * These are stable, non-secret links; env vars let them be changed without a
 * code deploy (e.g. if the Zoho form or Bookings page is replaced).
 */
export const onboardingLinks = {
  /** Zoho pre-setup checklist the buyer completes so Zanga can build the cohort. */
  checklistUrl:
    process.env.ONBOARDING_CHECKLIST_URL ||
    'https://forms.zohopublic.com/zangaafricanmetrics1/form/ZangaOnboardingChecklist/formperma/j6ls3uyp_LRDmyzluaM39VC-JGUSwtI1k3-TYo6r6As',
  /** Microsoft Bookings link to schedule a call with the support team. */
  bookingUrl:
    process.env.ONBOARDING_BOOKING_URL ||
    'https://bookings.cloud.microsoft/bookwithme/?bookingcode=c9ada8ea-6c6e-416e-8f31-08d6be729017&anonymous&ismsaljsauthenabled',
  /** Support desk email. */
  supportEmail: process.env.SUPPORT_EMAIL || 'support@zangametrics.com',
  /** Support desk phone / WhatsApp. */
  supportPhone: process.env.SUPPORT_PHONE || '+260767025051',
} as const

/** Typical time to set a cohort up once the checklist is in, shown to the buyer. */
export const ONBOARDING_SETUP_WINDOW = '48 hours'

import React from 'react'
import type { Metadata } from 'next'
import ContactHero from '@/components/contact/ContactHero'
import ContactFormSection from '@/components/contact/ContactFormSection'
import ContactFAQ from '@/components/contact/ContactFAQ'

export const metadata: Metadata = {
  title: 'Contact Us — Zanga',
  description:
    'Get in touch with Zanga for leadership assessments, coaching and workforce intelligence. Based in Lusaka, Zambia. We respond to enquiries within one business day.',
}

export default function ContactPage() {
  return (
    <>
      <ContactHero />
      <ContactFormSection />
      <ContactFAQ />
    </>
  )
}

import React from 'react'
import type { Metadata } from 'next'
import PricingHero from '@/components/pricing/PricingHero'
import PricingSolutions from '@/components/pricing/PricingSolutions'
import PricingFactors from '@/components/pricing/PricingFactors'
import PricingProducts from '@/components/pricing/PricingProducts'
import PricingStartHere from '@/components/pricing/PricingStartHere'
import PricingFaq from '@/components/pricing/PricingFaq'
import PricingCta from '@/components/pricing/PricingCta'

export const metadata: Metadata = {
  title: 'Pricing | Zanga',
  description:
    'Indicative pricing for Zanga leadership assessments, psychometrics, workforce intelligence, development and integrated enterprise programmes — scaled to the scope of your organisation and engagement.',
}

export default function PricingPage() {
  return (
    <>
      <PricingHero />
      <PricingSolutions />
      <PricingFactors />
      <PricingProducts />
      <PricingStartHere />
      <PricingFaq />
      <PricingCta />
    </>
  )
}

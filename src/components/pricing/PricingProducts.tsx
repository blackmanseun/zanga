import React from 'react'
import Link from 'next/link'
import OpenModalButton from '@/components/modal/OpenModalButton'
import { FiArrowRight } from 'react-icons/fi'

type Product = {
  name: string
  tagline: string
  description: string
  points?: string[]
  scope?: string
  cta: { label: string; href?: string; modal?: boolean }
}

const products: Product[] = [
  {
    name: 'Fit by Zanga',
    tagline: 'Hiring and candidate intelligence',
    description:
      'Fit engagements are priced according to the assessment pathway, number of candidates, roles and level of reporting required. Typical starting points include:',
    points: [
      'Leadership Competency Assessment — from $35 / person',
      'Clarity 4D Personality Assessment — from $85 / person',
      'Senior or leadership hiring — scoped according to assessment combination',
    ],
    cta: { label: 'Explore Fit by Zanga', href: '/products/fit-by-zanga' },
  },
  {
    name: 'Pulse by Zanga',
    tagline: 'Employee engagement and workforce intelligence',
    description:
      'Pulse pricing is based on workforce size, survey frequency, reporting requirements and level of customisation. Indicative starting points:',
    points: [
      'Up to 200 employees — from $3,500 / survey cycle',
      '201–499 employees — from $5,000 / survey cycle',
      '500+ employees — custom scope',
    ],
    cta: { label: 'Explore Pulse by Zanga', href: '/products/pulse-by-zanga' },
  },
  {
    name: 'Voice by Zanga',
    tagline: 'Stakeholder listening and case management',
    description:
      'Voice is priced according to stakeholder groups, intake channels, locations, case-management workflows and reporting requirements.',
    scope: 'Custom scope',
    cta: { label: 'Talk to Zanga About Voice', modal: true },
  },
  {
    name: 'Diligence by Zanga',
    tagline: 'Founder, management and investment intelligence',
    description:
      'Diligence is currently available through selected institutional and early-access engagements. Pricing is determined by the number of founders or management teams assessed, the depth of assessment and the investment, lending or portfolio use case.',
    scope: 'Custom scope / early access',
    cta: { label: 'Talk to Zanga About Diligence', modal: true },
  },
]

export default function PricingProducts() {
  return (
    <section id="products" className="scroll-mt-24 py-16 md:py-24 px-4 sm:px-6 lg:px-8 bg-white">
      <div className="max-w-7xl mx-auto">
        <div className="max-w-3xl mb-14">
          <span className="text-olive text-sm tracking-widest font-Montserrat font-semibold uppercase">
            Explore Zanga Products
          </span>
          <h2 className="text-3xl md:text-[2.8rem] leading-[1.1] font-bold text-gray-700 mt-3 font-MonaSans">
            Pricing by product
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {products.map((product) => (
            <div
              key={product.name}
              className="rounded-2xl border border-gray-200 p-7 md:p-8 flex flex-col"
            >
              <h3 className="text-xl font-bold text-gray-800 font-MonaSans">{product.name}</h3>
              <p className="text-olive text-sm font-semibold font-Montserrat mt-1 mb-4">
                {product.tagline}
              </p>
              <p className="text-sm text-gray-500 font-Montserrat leading-relaxed">
                {product.description}
              </p>

              {product.points && (
                <ul className="mt-4 space-y-2">
                  {product.points.map((point) => (
                    <li key={point} className="flex gap-2.5 text-sm text-gray-600 font-Montserrat">
                      <span className="mt-2 w-1.5 h-1.5 shrink-0 rounded-full bg-terracotta" aria-hidden="true" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              )}

              {product.scope && (
                <p className="mt-4">
                  <span className="inline-block rounded-full bg-gray-100 text-gray-600 text-xs font-semibold font-Montserrat px-3 py-1">
                    {product.scope}
                  </span>
                </p>
              )}

              <div className="mt-6 pt-5 border-t border-gray-100">
                {product.cta.modal ? (
                  <OpenModalButton
                    modal="book-a-demo"
                    className="inline-flex items-center gap-2 text-sm text-gray-900 font-semibold font-Montserrat hover:text-olive transition-colors"
                  >
                    {product.cta.label}
                    <FiArrowRight size={16} aria-hidden="true" />
                  </OpenModalButton>
                ) : (
                  <Link
                    href={product.cta.href!}
                    className="inline-flex items-center gap-2 text-sm text-gray-900 font-semibold font-Montserrat hover:text-olive transition-colors"
                  >
                    {product.cta.label}
                    <FiArrowRight size={16} aria-hidden="true" />
                  </Link>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

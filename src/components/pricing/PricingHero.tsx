import React from 'react'
import Link from 'next/link'
import OpenModalButton from '@/components/modal/OpenModalButton'

export default function PricingHero() {
  return (
    <section
      style={{ backgroundColor: 'rgb(250, 248, 246)' }}
      className="relative w-full font-Montserrat px-4 sm:px-6 lg:px-8"
    >
      <div className="py-16 md:py-24 mx-auto max-w-4xl text-center">
        <span className="text-olive text-sm tracking-widest font-Montserrat font-semibold uppercase">
          Pricing
        </span>
        <h1 className="text-[2.25rem] md:text-[3.25rem] font-bold leading-[1.1] text-gray-700 font-MonaSans mt-4 mb-6">
          Clear starting points.{' '}
          <span className="text-terracotta">Flexible pricing</span> for more complex needs.
        </h1>
        <p className="text-gray-600 text-[16px] md:text-[18px] leading-relaxed font-Montserrat max-w-2xl mx-auto mb-8">
          Whether you need to assess leadership capability, improve hiring, understand your workforce or
          build a wider people-intelligence programme, <strong>Zanga</strong> offers clear starting points
          with pricing that scales with the scope of your organisation and engagement.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-2 text-xs md:text-sm font-semibold text-gray-500 font-Montserrat mb-10">
          <span>Indicative pricing</span>
          <span className="text-gray-300" aria-hidden="true">|</span>
          <span>USD</span>
          <span className="text-gray-300" aria-hidden="true">|</span>
          <span>Corporate &amp; institutional clients</span>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            href="#start-here"
            className="md:text-[16px] text-[14px] text-center bg-olive text-white px-8 py-3 rounded-md font-bold hover:bg-olive/90 transition-colors font-Montserrat"
          >
            Find the Right Solution
          </Link>
          <OpenModalButton
            modal="book-a-demo"
            className="md:text-[16px] text-[14px] text-center border border-terracotta text-terracotta px-8 py-3 rounded-md font-bold hover:bg-terracotta/10 transition-colors font-Montserrat"
          >
            Talk to Zanga
          </OpenModalButton>
        </div>
      </div>
    </section>
  )
}

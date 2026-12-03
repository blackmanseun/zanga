import React from 'react'
import Link from 'next/link'
import Reveal from '@/components/ui/Reveal'
import OpenModalButton from '@/components/modal/OpenModalButton'

export default function PricingCta() {
  return (
    <section className="md:pb-24 pb-14 pt-4 px-4 sm:px-6 lg:px-8 bg-white">
      <div className="max-w-7xl mx-auto">
        <Reveal>
          <div className="md:rounded-3xl rounded-xl bg-[#282A30] py-10 px-4 md:p-14">
            <div className="grid md:grid-cols-5 gap-10 items-center">
              <div className="md:col-span-3">
                <h2 className="text-3xl md:text-[2.5rem] font-bold font-MonaSans leading-[1.1] text-white mb-4">
                  Start with the decision you need to make
                </h2>
                <p className="text-white/60 font-Montserrat leading-relaxed max-w-xl text-md">
                  Tell us what you are trying to understand, improve or develop, and we will help you identify
                  the most appropriate <strong>Zanga</strong> solution and investment.
                </p>
              </div>
              <div className="md:col-span-2 md:flex flex-col items-end">
                <p className="text-sm text-white/50 font-Montserrat mb-3">Choose how you&apos;d like to start</p>
                <div className="flex flex-col sm:flex-row gap-3">
                  <Link
                    href="#start-here"
                    className="bg-olive text-white px-8 py-3 rounded-full font-semibold text-sm hover:bg-olive/90 transition-colors font-Montserrat text-center"
                  >
                    Find the Right Solution
                  </Link>
                  <OpenModalButton
                    modal="book-a-demo"
                    className="border border-white text-white px-8 py-3 rounded-full font-semibold text-sm font-Montserrat text-center hover:bg-white hover:text-[#282A30] transition-colors"
                  >
                    Talk to Zanga
                  </OpenModalButton>
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}

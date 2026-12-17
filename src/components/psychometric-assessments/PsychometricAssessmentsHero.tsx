'use client'

import React from 'react'
import PsychometricAssessmentsLogoMarquee from '@/components/psychometric-assessments/PsychometricAssessmentsLogoMarquee'
import PsychometricAssessmentsHeroGrid from '@/components/psychometric-assessments/PsychometricAssessmentsHeroGrid'
import OpenModalButton from '@/components/modal/OpenModalButton'

export default function PsychometricAssessmentsHero() {
  return (
      <section
          style={{ backgroundColor: 'rgb(250, 248, 246)' }}
          className="z-10 overflow-hidden relative w-full font-Montserrat px-4 sm:px-6 lg:px-8"
      >
        <div className="py-16 md:py-20 mx-auto max-w-7xl grid grid-cols-1 md:grid-cols-5 xl:grid-cols-2 md:gap-10">
          <div className="order-1 md:order-none md:col-span-3 md:col-start-1 xl:col-span-1 md:row-start-1 text-left">
            <h1 className="text-[2.5rem] md:text-[3rem] font-bold leading-tight text-gray-700 font-MonaSans mb-6">
              Understand how <br className="hidden md:block"/> people <span className="md:text-terracotta">think, work <br className="hidden md:block"/> and relate</span>
            </h1>
            <p className="text-gray-600 text-[16px] md:text-[17px] leading-relaxed font-Montserrat max-w-xl mb-10">
              The <strong>Zanga Personality Assessment</strong> gives organisations structured insight into behavioural preferences, communication style and ways of working.
              <br/>Use it to look beyond CVs and interviews, understand people more clearly and bring additional evidence into hiring, development and team decisions.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <OpenModalButton
                  modal="book-a-demo"
                  className="md:text-[16px] text-[14px] text-center bg-olive text-white px-8 py-3 rounded-md font-bold hover:bg-olive/90 transition-colors font-Montserrat"
              >
                Request a demo
              </OpenModalButton>
              <a
                  href="https://zangametrics.scoreapp.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-center border border-terracotta text-terracotta px-8 py-3 rounded-md font-semibold md:text-[16px] text-[14px] hover:bg-terracotta hover:text-white transition-colors font-Montserrat"
              >
                Take a Free Assessment
              </a>
            </div>
            <PsychometricAssessmentsLogoMarquee/>
          </div>

          <div className="order-2 md:order-none md:col-span-2 xl:col-span-1 xl:col-start-2 md:row-start-1">
            <PsychometricAssessmentsHeroGrid/>
          </div>
        </div>
      </section>
  )
}

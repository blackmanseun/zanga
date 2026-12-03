'use client'

import React, { useState } from 'react'
import {
  FiArrowRight,
  FiChevronDown,
  FiTag,
  FiPackage,
  FiUsers,
  FiMessageCircle,
  FiLayers,
  FiGlobe,
} from 'react-icons/fi'
import type { IconType } from 'react-icons'
import OpenModalButton from '@/components/modal/OpenModalButton'

type FaqItem = {
  Icon: IconType
  question: string
  answer: React.ReactNode
}

const faqs: FaqItem[] = [
  {
    Icon: FiTag,
    question: 'Are these Zanga’s final prices?',
    answer: (
      <>
        The prices shown are indicative starting points for corporate and institutional clients. Final pricing
        depends on participant numbers, scope, customisation, reporting and delivery requirements.
      </>
    ),
  },
  {
    Icon: FiPackage,
    question: 'Can we start with one solution before committing to a larger programme?',
    answer: (
      <>
        Yes. Many organisations begin with a single assessment, survey or cohort and expand once they
        understand the insight and where further support may be valuable.
      </>
    ),
  },
  {
    Icon: FiUsers,
    question: 'Do you offer volume pricing?',
    answer: (
      <>
        Yes. Pricing can be structured differently for larger cohorts, recurring assessment programmes or
        enterprise-wide engagements. Speak with <strong>Zanga</strong> about the scale of your programme.
      </>
    ),
  },
  {
    Icon: FiMessageCircle,
    question: 'Are facilitation, debriefs or coaching included?',
    answer: (
      <>
        This depends on the solution. Some engagements include standard reporting, while facilitated debriefs,
        coaching, workshops or additional advisory support may be priced separately.
      </>
    ),
  },
  {
    Icon: FiLayers,
    question: 'Can Zanga combine several solutions into one proposal?',
    answer: (
      <>
        Yes. Leadership assessments, psychometrics, workforce intelligence, stakeholder listening, development
        and other <strong>Zanga</strong> solutions can be combined into an integrated programme where
        appropriate.
      </>
    ),
  },
  {
    Icon: FiGlobe,
    question: 'Do you offer pricing for multi-country or enterprise engagements?',
    answer: (
      <>
        Yes. Multi-country, multi-business-unit and enterprise programmes are scoped separately based on scale,
        complexity, reporting needs, implementation support and any required customisation.
      </>
    ),
  },
]

export default function PricingFaq() {
  const [openIndex, setOpenIndex] = useState<number | null>(null)

  return (
    <section id="pricing-faqs" className="scroll-mt-24 py-16 md:py-24 px-4 sm:px-6 lg:px-8 bg-white">
      <div className="max-w-7xl mx-auto">
        <div className="mb-14">
          <span className="text-olive text-sm tracking-widest font-Montserrat font-semibold uppercase">
            FAQs
          </span>
          <h2 className="text-3xl md:text-[2.8rem] leading-[1.1] font-bold text-gray-700 mt-3 font-MonaSans">
            Frequently asked questions
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
          {[0, 1].map((colIndex) => (
            <div key={colIndex} className="flex flex-col gap-4">
              {faqs.map((faq, i) => {
                if (i % 2 !== colIndex) return null
                const open = openIndex === i
                return (
                  <div key={faq.question} className="rounded-xl border border-gray-300 p-5">
                    <button
                      type="button"
                      onClick={() => setOpenIndex(open ? null : i)}
                      aria-expanded={open}
                      className="w-full flex items-center gap-4 text-left"
                    >
                      <span className="w-9 h-9 shrink-0 rounded-lg bg-white border border-gray-200 flex items-center justify-center text-olive">
                        <faq.Icon size={16} aria-hidden="true" />
                      </span>
                      <span className="flex-1 text-sm font-semibold text-gray-900 font-Montserrat">
                        {faq.question}
                      </span>
                      <FiChevronDown
                        size={18}
                        aria-hidden="true"
                        className={`shrink-0 text-gray-400 transition-transform duration-300 ${open ? 'rotate-180' : ''}`}
                      />
                    </button>
                    <div
                      className={`grid transition-all duration-300 ease-in-out ${
                        open ? 'grid-rows-[1fr] opacity-100 mt-3' : 'grid-rows-[0fr] opacity-0'
                      }`}
                    >
                      <div className="overflow-hidden">
                        <p className="text-sm text-gray-500 font-Montserrat leading-relaxed pl-[52px]">
                          {faq.answer}
                        </p>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          ))}
        </div>

        <div className="mt-14">
          <p className="text-gray-500 font-Montserrat mb-2">Can&apos;t find what you&apos;re looking for?</p>
          <OpenModalButton
            modal="book-a-demo"
            className="inline-flex items-center gap-2 text-gray-900 font-semibold font-Montserrat hover:text-olive transition-colors"
          >
            Talk to our team
            <FiArrowRight size={16} aria-hidden="true" />
          </OpenModalButton>
        </div>
      </div>
    </section>
  )
}

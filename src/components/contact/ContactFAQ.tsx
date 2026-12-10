'use client'

import React, { useState } from 'react'
import type { ElementType } from 'react'
import { HiChevronDown, HiClock, HiBuildingOffice2, HiAcademicCap, HiVideoCamera } from 'react-icons/hi2'

type FAQ = {
  icon: ElementType
  question: string
  answer: string
}

const FAQS: FAQ[] = [
  {
    icon: HiClock,
    question: 'How quickly can we get started?',
    answer:
      'Once we understand your needs, we can typically present a shortlist of matched coaches within 5 business days and begin a programme within 2–3 weeks.',
  },
  {
    icon: HiBuildingOffice2,
    question: 'What is the minimum engagement size?',
    answer:
      'We work with organisations of all sizes. Our smallest engagement is a single executive coaching programme; our largest span thousands of leaders across multiple countries.',
  },
  {
    icon: HiAcademicCap,
    question: 'Are your coaches ICF certified?',
    answer:
      'All coaches in our network hold recognised professional coaching credentials (ICF ACC, PCC, or MCC). We also verify sector experience and references.',
  },
  {
    icon: HiVideoCamera,
    question: 'Do you offer virtual coaching?',
    answer:
      'Yes. All our solutions are available fully virtually, in-person, or in hybrid format depending on your preference and location.',
  },
]

function FAQItem({ faq, isOpen, onToggle }: { faq: FAQ; isOpen: boolean; onToggle: () => void }) {
  const Icon = faq.icon
  return (
    <div className="border-b border-gray-200 last:border-b-0">
      <button onClick={onToggle} className="w-full flex items-center gap-4 py-5 text-left group">
        <div className="w-9 h-9 rounded-lg border border-gray-200 flex items-center justify-center shrink-0 group-hover:border-terracotta/30 transition-colors duration-200">
          <Icon className="w-4 h-4 text-gray-400 group-hover:text-terracotta transition-colors duration-200" aria-hidden="true" />
        </div>
        <span className="flex-1 font-MonaSans text-gray-900 font-semibold text-base leading-snug">
          {faq.question}
        </span>
        <HiChevronDown
          className={`w-5 h-5 text-gray-400 shrink-0 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`}
          aria-hidden="true"
        />
      </button>
      <div className={`overflow-hidden transition-all duration-300 ${isOpen ? 'max-h-48 opacity-100' : 'max-h-0 opacity-0'}`}>
        <p className="pb-5 pl-[52px] pr-4 font-Montserrat text-gray-500 text-sm leading-relaxed">
          {faq.answer}
        </p>
      </div>
    </div>
  )
}

export default function ContactFAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(0)

  return (
    <section className="bg-gray-50 py-20 px-6">
      <div className="max-w-3xl mx-auto">
        <h2 className="font-MonaSans text-gray-900 text-3xl md:text-[2.5rem] font-bold tracking-tight mb-10">
          Frequently asked questions
        </h2>
        <div className="border-t border-gray-200">
          {FAQS.map((faq, index) => (
            <FAQItem
              key={index}
              faq={faq}
              isOpen={openIndex === index}
              onToggle={() => setOpenIndex(openIndex === index ? null : index)}
            />
          ))}
        </div>
      </div>
    </section>
  )
}

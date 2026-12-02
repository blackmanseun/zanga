import React from 'react'
import Link from 'next/link'
import OpenModalButton from '@/components/modal/OpenModalButton'
import { FiArrowRight } from 'react-icons/fi'

const rows: Array<{ need: string; label: string; href: string }> = [
  { need: 'Understand leadership capability', label: 'Leadership Assessments', href: '/assessments/leadership-assessments' },
  { need: 'Make a better hiring decision', label: 'Fit by Zanga', href: '/products/fit-by-zanga' },
  { need: 'Understand employee engagement or culture', label: 'Pulse by Zanga', href: '/products/pulse-by-zanga' },
  { need: 'Listen to communities or stakeholders', label: 'Voice by Zanga', href: '/products/voice-by-zanga' },
  { need: 'Strengthen capability after assessment', label: 'Training & Development', href: '/solutions/develop-stronger-leaders' },
  { need: 'Add people insight to investment or lending', label: 'Diligence by Zanga', href: '/products/diligence-by-zanga' },
  { need: 'Address a wider organisational challenge', label: 'Enterprise Programme', href: '/solutions/enterprises' },
]

export default function PricingStartHere() {
  return (
    <section
      id="start-here"
      style={{ backgroundColor: 'rgb(250, 248, 246)' }}
      className="scroll-mt-24 py-16 md:py-24 px-4 sm:px-6 lg:px-8"
    >
      <div className="max-w-5xl mx-auto">
        <div className="max-w-2xl mb-12">
          <span className="text-olive text-sm tracking-widest font-Montserrat font-semibold uppercase">
            Start Here
          </span>
          <h2 className="text-3xl md:text-[2.8rem] leading-[1.1] font-bold text-gray-700 mt-3 font-MonaSans">
            Not sure which solution is right for you?
          </h2>
          <p className="text-gray-600 font-Montserrat leading-relaxed mt-5">
            Start with the decision you are trying to make.
          </p>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white overflow-hidden">
          <div className="hidden sm:grid grid-cols-2 px-6 py-3 bg-gray-50 border-b border-gray-200 text-[11px] uppercase tracking-wider text-gray-400 font-semibold font-Montserrat">
            <span>If you need to…</span>
            <span>Start with…</span>
          </div>
          {rows.map((row) => (
            <Link
              key={row.need}
              href={row.href}
              className="group grid grid-cols-1 sm:grid-cols-2 gap-1 sm:gap-4 items-center px-6 py-4 border-t border-gray-100 first:border-t-0 sm:first:border-t hover:bg-gray-50 transition-colors"
            >
              <span className="text-sm text-gray-700 font-Montserrat">{row.need}</span>
              <span className="inline-flex items-center gap-2 text-sm font-semibold text-gray-900 font-Montserrat group-hover:text-olive transition-colors">
                {row.label}
                <FiArrowRight
                  size={15}
                  aria-hidden="true"
                  className="text-olive transition-transform group-hover:translate-x-0.5"
                />
              </span>
            </Link>
          ))}
        </div>

        <div className="mt-10">
          <OpenModalButton
            modal="book-a-demo"
            className="inline-block text-center bg-olive text-white px-8 py-3 rounded-md font-bold text-sm hover:bg-olive/90 transition-colors font-Montserrat"
          >
            Find the Right Solution
          </OpenModalButton>
        </div>
      </div>
    </section>
  )
}

import React from 'react'
import Link from 'next/link'
import OpenModalButton from '@/components/modal/OpenModalButton'
import { FiArrowRight } from 'react-icons/fi'

const rows: Array<{ need: string; label: string; cta: string; href: string }> = [
  { need: 'Understand leadership capability', label: 'Leadership Assessments', cta: 'Explore Leadership Solutions', href: '/assessments/leadership-assessments' },
  { need: 'Make a better hiring decision', label: 'Fit by Zanga', cta: 'Explore Fit by Zanga', href: '/products/fit-by-zanga' },
  { need: 'Understand employee engagement or culture', label: 'Pulse by Zanga', cta: 'Explore Pulse by Zanga', href: '/products/pulse-by-zanga' },
  { need: 'Listen to communities or stakeholders', label: 'Voice by Zanga', cta: 'Explore Voice by Zanga', href: '/products/voice-by-zanga' },
  { need: 'Strengthen capability after assessment', label: 'Training & Development', cta: 'Explore Development Solutions', href: '/solutions/develop-stronger-leaders' },
  { need: 'Add people insight to investment or lending', label: 'Diligence by Zanga', cta: 'Explore Diligence by Zanga', href: '/products/diligence-by-zanga' },
  { need: 'Address a wider organisational challenge', label: 'Enterprise Programme', cta: 'Explore Enterprise Solutions', href: '/solutions/enterprises' },
]

export default function PricingStartHere() {
  return (
    <section
      id="start-here"
      style={{ backgroundColor: 'rgb(250, 248, 246)' }}
      className="scroll-mt-24 relative overflow-hidden py-16 md:py-20 px-4 sm:px-6 lg:px-8"
    >
      <div className="absolute inset-0">
        <div className="bg-[#282A30] w-full md:h-[60%] h-[40%]" />
      </div>
      <div className="relative max-w-7xl mx-auto">
        <div className="mb-10">
          <span className="text-olive text-sm uppercase tracking-widest font-Montserrat font-semibold">
            Start Here
          </span>
          <h2 className="max-w-3xl text-white text-3xl md:text-[2.75rem] font-bold mt-3 mb-6 font-MonaSans leading-tight">
            Not sure which solution<br/> is right for you?
          </h2>
          <p className="text-gray-200 font-Montserrat leading-relaxed max-w-2xl">
            Start with the decision you are trying to make.
          </p>
        </div>

        <div className="bg-white rounded-2xl shadow-sm px-6 py-10 sm:px-10 sm:py-12">
          {rows.map((row, i) => (
            <Link
              key={row.need}
              href={row.href}
              className={`group relative flex items-start ${i < rows.length - 1 ? 'pb-8' : ''} before:content-[''] before:h-full before:absolute before:top-0 before:left-[27.5px] before:w-px before:bg-terracotta/15 ${i === rows.length - 1 ? 'before:hidden' : ''}`}
            >
              <div className="relative z-10 text-terracotta flex justify-center items-center min-h-[55px] min-w-[55px] rounded-full text-[18px] font-MonaSans shadow-lg bg-white shrink-0">
                {i + 1}
              </div>
              <div className="ml-6 mt-4 sm:ml-8 w-full">
                <div className="md:grid md:grid-cols-[1.4fr_1fr_1.2fr] items-center gap-6">
                  <h5 className="md:text-[17px] text-[16px] font-semibold text-gray-900 font-Montserrat">
                    {row.need}
                  </h5>
                  <p className="text-[15px] text-gray-500 font-Montserrat mt-1 md:mt-0">
                    {row.label}
                  </p>
                  <span className="inline-flex items-center gap-2 text-[14px] font-semibold text-olive font-Montserrat mt-2 md:mt-0">
                    {row.cta}
                    <FiArrowRight
                      size={15}
                      aria-hidden="true"
                      className="transition-transform group-hover:translate-x-0.5"
                    />
                  </span>
                </div>
                {i < rows.length - 1 && <hr className="md:mt-6 mt-4 border-gray-200" />}
              </div>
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

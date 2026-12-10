import React from 'react'
import {FiArrowUpRight, FiUserPlus, FiActivity, FiMessageSquare, FiSearch} from 'react-icons/fi'
import type {IconType} from 'react-icons'
import CardAction from '@/components/ui/CardAction'

type Product = {
  name: string
  question: string
  descriptor: string
  color: string
  Icon: IconType
  cta: string
  href: string
}

const products: Product[] = [
  {
    name: 'FIT',
    question: 'Who should we bring into the organisation?',
    descriptor: 'Candidate and hiring intelligence.',
    color: '#a3a748',
    Icon: FiUserPlus,
    cta: 'Explore Fit by Zanga',
    href: '/products/fit-by-zanga',
  },
  {
    name: 'PULSE',
    question: 'What are our people experiencing?',
    descriptor: 'Employee engagement and workforce intelligence.',
    color: '#c55e36',
    Icon: FiActivity,
    cta: 'Explore Pulse by Zanga',
    href: '/products/pulse-by-zanga',
  },
  {
    name: 'VOICE',
    question: 'What are our stakeholders telling us?',
    descriptor: 'Stakeholder listening and issue intelligence.',
    color: '#6a6d2f',
    Icon: FiMessageSquare,
    cta: 'Explore Voice by Zanga',
    href: '/products/voice-by-zanga',
  },
  {
    name: 'DILIGENCE',
    question: 'Who are the people behind this business?',
    descriptor: 'Founder, management and investment intelligence.',
    color: '#803d23',
    Icon: FiSearch,
    cta: 'Explore Diligence by Zanga',
    href: '/products/diligence-by-zanga',
  },
]

export default function AboutEcosystem() {
  return (
    <section className="relative bg-white md:py-28 py-16 px-4 sm:px-6 lg:px-8 overflow-hidden">
      <div className="max-w-7xl mx-auto relative">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-12 lg:gap-16 items-center">
          {/* Left — narrative */}
          <div className="lg:col-span-2">
            <span className="text-olive text-sm uppercase tracking-widest font-Montserrat font-semibold">
              More Than an Assessment Company
            </span>
            <h2 className="text-3xl md:text-[2.75rem] font-bold text-gray-700 mt-3 mb-5 font-MonaSans leading-[1.1]">
              One intelligence ecosystem. Multiple ways to understand what matters.
            </h2>
            <div className="space-y-4 text-gray-500 font-Montserrat leading-relaxed">
              <p>Organisations rarely have only one people question.</p>
              <p>
                A leadership challenge may also be a succession challenge. An engagement issue may be
                connected to management behaviour. A stakeholder concern may signal an operational risk.
                A hiring decision may shape the performance of an entire team.
              </p>
              <p>
                Zanga is building an integrated people-intelligence ecosystem that allows organisations
                to connect these signals rather than examine them in isolation.
              </p>
            </div>
          </div>

          {/* Right — ecosystem products */}
          <div className="lg:col-span-3 grid grid-cols-1 sm:grid-cols-2 gap-x-10 gap-y-10">
            {products.map((product, index) => (
              <div key={product.name} className="group h-full flex flex-col">
                <span
                  className="w-12 h-12 rounded-full flex items-center justify-center mb-4"
                  style={{backgroundColor: `${product.color}1F`, color: product.color}}
                >
                  <product.Icon size={20} aria-hidden="true"/>
                </span>
                <h3
                  className="text-base font-bold font-MonaSans tracking-wide mb-1.5"
                  style={{color: product.color}}
                >
                  {index +1}. {product.name}
                </h3>
                <p className="text-gray-800 text-[15px] font-semibold font-Montserrat leading-snug mb-1">
                  {product.question}
                </p>
                <p className="text-gray-500 text-sm font-Montserrat leading-relaxed flex-1">
                  {product.descriptor}
                </p>
                <CardAction
                  href={product.href}
                  className="inline-flex items-center gap-2 mt-4 text-[14px] font-semibold font-Montserrat"
                  style={{color: product.color}}
                >
                  {product.cta}
                  <FiArrowUpRight
                    size={16}
                    aria-hidden="true"
                    className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  />
                </CardAction>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

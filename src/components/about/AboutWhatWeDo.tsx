import React from 'react'
import {FiArrowUpRight, FiAward, FiUserCheck, FiUsers, FiMessageCircle, FiBriefcase, FiBookOpen} from 'react-icons/fi'
import type {IconType} from 'react-icons'
import Reveal from '@/components/ui/Reveal'
import CardAction from '@/components/ui/CardAction'

type Card = {
  label: string
  description: string
  cta: string
  href: string
  color: string
  icon: IconType
}

const OLIVE = '#a3a748'
const GOLD = '#FDBF12'
const TERRACOTTA = '#c55e36'

const cards: Card[] = [
  {
    label: 'Leadership Intelligence',
    description:
      'Understand leadership capability, potential, development priorities and succession readiness.',
    cta: 'Explore Leadership Assessments',
    href: '/assessments/leadership-assessments',
    color: OLIVE,
    icon: FiAward,
  },
  {
    label: 'Talent Intelligence',
    description: 'Bring structured behavioural and psychometric insight into recruitment and selection.',
    cta: 'Explore Fit by Zanga',
    href: '/products/fit-by-zanga',
    color: GOLD,
    icon: FiUserCheck,
  },
  {
    label: 'Workforce Intelligence',
    description:
      'Understand employee engagement, culture, team effectiveness and workforce experience.',
    cta: 'Explore Pulse by Zanga',
    href: '/products/pulse-by-zanga',
    color: TERRACOTTA,
    icon: FiUsers,
  },
  {
    label: 'Stakeholder Intelligence',
    description:
      'Listen to communities, customers, beneficiaries, employees and other stakeholders more systematically.',
    cta: 'Explore Voice by Zanga',
    href: '/products/voice-by-zanga',
    color: OLIVE,
    icon: FiMessageCircle,
  },
  {
    label: 'Investment & Management Intelligence',
    description:
      'Add structured founder and management-team insight to investment, lending and portfolio decisions.',
    cta: 'Explore Diligence by Zanga',
    href: '/products/diligence-by-zanga',
    color: GOLD,
    icon: FiBriefcase,
  },
  {
    label: 'Development',
    description: 'Turn assessment findings into targeted leadership, team and organisational development.',
    cta: 'Explore Training & Development',
    href: '/solutions/develop-stronger-leaders',
    color: TERRACOTTA,
    icon: FiBookOpen,
  },
]

export default function AboutWhatWeDo() {
  return (
    <section
      style={{backgroundColor: 'rgb(250, 248, 246)'}}
      className="md:py-20 py-14 px-4 sm:px-6 lg:px-8"
    >
      <div className="max-w-7xl mx-auto">
        <div className="md:mb-16 mb-6">
          <span className="text-olive text-sm uppercase tracking-widest font-Montserrat font-semibold">
            What We Do
          </span>
          <h2 className="text-3xl md:text-[2.8rem] leading-[1.1] font-bold text-gray-700 mt-3 font-MonaSans max-w-3xl">
            People and stakeholder intelligence for better decisions.
          </h2>
          <p className="text-gray-500 text-[16px] md:text-lg font-Montserrat leading-relaxed mt-5 max-w-2xl">
            Zanga helps organisations understand the people behind the decisions that matter.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {cards.map((card, i) => {
            const Icon = card.icon
            return (
              <Reveal key={card.label} delayMs={(i % 3) * 90} className="h-full">
                <div className="group h-full flex flex-col rounded-2xl p-6 sm:p-8 bg-white border border-slate-200 shadow-sm hover:-translate-y-1 hover:shadow-lg transition-all duration-300">
                  <div className="flex items-start justify-between gap-4 mb-3">
                    <h3 className="text-[20px] font-semibold font-MonaSans text-gray-800/90">{card.label}</h3>
                    <span
                      aria-hidden="true"
                      className="w-9 h-9 text-white shrink-0 rounded-full flex items-center justify-center"
                      style={{backgroundColor: card.color}}
                    >
                      <Icon size={18}/>
                    </span>
                  </div>
                  <p className="text-gray-700 text-[16px] font-Montserrat leading-relaxed mb-6 flex-1">
                    {card.description}
                  </p>
                  <CardAction
                    href={card.href}
                    className="inline-flex items-center gap-2 text-[14px] font-semibold font-Montserrat"
                    style={{color: card.color}}
                  >
                    {card.cta}
                    <FiArrowUpRight
                      size={16}
                      aria-hidden="true"
                      className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    />
                  </CardAction>
                </div>
              </Reveal>
            )
          })}
        </div>
      </div>
    </section>
  )
}

import React from 'react'
import Link from 'next/link'
import { FiTarget, FiBriefcase, FiUsers, FiTrendingUp, FiArrowRight } from 'react-icons/fi'
import type { IconType } from 'react-icons'
import type { ModalKey } from '@/components/modal/ModalProvider'
import Reveal from '@/components/ui/Reveal'
import OpenModalButton from '@/components/modal/OpenModalButton'

type Decision = {
    title: string
    description: string
    cta: string
    href?: string
    modal?: ModalKey
    Icon: IconType
}

const decisions: Decision[] = [
    {
        title: 'Hiring for a Role',
        description: 'Understand more than qualifications and interview performance. Use the personality assessment to add behavioural and working-style insight to the recruitment process.',
        cta: 'Explore Fit by Zanga',
        href: '/products/fit-by-zanga',
        Icon: FiTarget,
    },
    {
        title: 'Placing People in the Right Roles',
        description: 'Understand how someone prefers to work. Use assessment insight alongside role requirements, experience and other relevant information when considering placement.',
        cta: 'Talk to Zanga',
        modal: 'book-a-demo',
        Icon: FiBriefcase,
    },
    {
        title: 'Building or Reshaping a Team',
        description: 'Understand the mix of working styles within the team. Bring individual profiles together to explore communication preferences, behavioural differences and team dynamics.',
        cta: 'Explore Team Assessments',
        href: '/solutions/build-high-performing-teams',
        Icon: FiUsers,
    },
    {
        title: 'Developing an Individual or Leader',
        description: 'Use insight to make development more focused. Bring Zanga Personality Assessment into coaching and development conversations to strengthen self-awareness and identify useful areas for growth.',
        cta: 'Explore Development Solutions',
        href: '/solutions/develop-stronger-leaders',
        Icon: FiTrendingUp,
    },
]

export default function PsychometricAssessmentsMoments() {
    return (
        <section className="bg-contain md:py-20 py-14 px-4 sm:px-6 lg:px-8 bg-white">
            <div className="max-w-7xl mx-auto">
                <div className="md:text-center mb-16">
                    <span className="text-olive text-sm uppercase tracking-widest font-Montserrat font-semibold">
                        Find Your Fit
                    </span>
                    <h2 className="hidden md:block text-3xl md:text-[2.8rem] leading-[1.1] font-bold text-gray-700 mt-3 font-MonaSans max-w-2xl mx-auto">
                        Designed for Different People Decisions
                    </h2>
                    <h2 className="block md:hidden text-3xl md:text-[2.8rem] leading-[1.1] font-bold text-gray-700 mt-3 font-MonaSans max-w-2xl mx-auto">
                        Designed for different people decisions
                    </h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                    {decisions.map((decision, i) => (
                        <Reveal key={decision.title} y={24} delayMs={i * 80} className="h-full">
                            <div className="h-full flex flex-col border border-slate-200 p-4 rounded-xl bg-[#FAF8F6] group hover:-translate-y-1 hover:shadow-lg transition-all duration-300">
                                <div className="w-14 h-14 rounded-2xl bg-white shadow-sm flex items-center justify-center mb-5">
                                    <decision.Icon size={22} className="text-gray-700" aria-hidden="true"/>
                                </div>
                                <h3 className="text-lg font-bold text-gray-700 font-MonaSans mb-2">{decision.title}</h3>
                                <p className="text-sm text-gray-600 leading-relaxed font-Montserrat mb-4">
                                    {decision.description}
                                </p>
                                <div className="mt-auto">
                                    {decision.href ? (
                                        <Link
                                            href={decision.href}
                                            className="inline-flex items-center gap-1.5 text-sm font-semibold font-Montserrat text-terracotta hover:gap-2.5 transition-all"
                                        >
                                            {decision.cta}
                                            <FiArrowRight size={15} aria-hidden="true"/>
                                        </Link>
                                    ) : (
                                        <OpenModalButton
                                            modal={decision.modal as ModalKey}
                                            className="inline-flex items-center gap-1.5 text-sm font-semibold font-Montserrat text-terracotta hover:gap-2.5 transition-all"
                                        >
                                            {decision.cta}
                                            <FiArrowRight size={15} aria-hidden="true"/>
                                        </OpenModalButton>
                                    )}
                                </div>
                            </div>
                        </Reveal>
                    ))}
                </div>
            </div>
        </section>
    )
}

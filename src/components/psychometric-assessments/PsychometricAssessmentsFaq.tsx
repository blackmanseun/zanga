'use client'

import React, { useState } from 'react'
import {
    FiArrowRight,
    FiChevronDown,
    FiHelpCircle,
    FiBarChart2,
    FiUserCheck,
    FiTrendingUp,
    FiUsers,
    FiFileText,
    FiClock,
    FiLayers,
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
        Icon: FiHelpCircle,
        question: 'What is the Zanga Personality Assessment?',
        answer: (
            <>It is a licensed personality assessment that provides structured insight into an individual&apos;s behavioural preferences, communication style and approach to work.</>
        ),
    },
    {
        Icon: FiBarChart2,
        question: 'What does the Zanga Personality Assessment measure?',
        answer: (
            <>The assessment provides insight into behavioural and personality preferences, communication style and working approach. For more detailed information about the specific dimensions used within the personality assessment, speak with the <strong>Zanga</strong> team.</>
        ),
    },
    {
        Icon: FiUserCheck,
        question: 'Can Zanga Personality Assessment be used for hiring?',
        answer: (
            <>Yes. It can provide additional behavioural insight during recruitment, but it should be considered alongside interviews, experience, references and other relevant selection criteria.</>
        ),
    },
    {
        Icon: FiTrendingUp,
        question: 'Can it also be used for development?',
        answer: (
            <>Yes. Zanga Personality Assessment can support coaching, self-awareness, team development and individual development planning.</>
        ),
    },
    {
        Icon: FiUsers,
        question: 'Can we assess an entire team?',
        answer: (
            <>Yes. Individual profiles can be brought together to help explore behavioural and communication differences across a team. Where the objective is broader team effectiveness, <strong>Zanga</strong> may recommend additional team-assessment approaches.</>
        ),
    },
    {
        Icon: FiFileText,
        question: 'How are the results interpreted?',
        answer: (
            <>The assessment produces an individual profile. <strong>Zanga</strong> can help organisations interpret the results in relation to the person&apos;s role, team and organisational context.</>
        ),
    },
    {
        Icon: FiClock,
        question: 'How long does the assessment take?',
        answer: (
            <>Completion time and delivery arrangements depend on the assessment format being used. The <strong>Zanga</strong> team can confirm this before the assessment is administered.</>
        ),
    },
    {
        Icon: FiLayers,
        question: 'Is Zanga Personality Assessment the only psychometric assessment Zanga offers?',
        answer: (
            <>It is currently the primary licensed personality assessment presented within <strong>Zanga&apos;s</strong> psychometric offering. Other <strong>Zanga</strong> assessments may be more appropriate where the organisation is trying to understand leadership capability, potential, team effectiveness or another specific question.</>
        ),
    },
]

export default function PsychometricAssessmentsFaq() {
    const [openIndex, setOpenIndex] = useState<number | null>(null)

    return (
        <section
            id="assessment-faqs"
            className="scroll-mt-24 py-20 px-4 sm:px-6 lg:px-8 bg-white">
            <div className="max-w-7xl mx-auto">
                <div className="mb-14">
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
                        <div>
                            <span className="text-olive text-sm tracking-widest font-Montserrat font-semibold">
                                FAQs
                            </span>
                            <h2 className="text-3xl md:text-[2.8rem] leading-[1.1] font-bold text-gray-700 mt-3 font-MonaSans max-w-2xl mx-auto">
                                Frequently asked questions
                            </h2>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
                    {[0, 1].map((colIndex) => (
                        <div key={colIndex} className="flex flex-col gap-4">
                            {faqs.map((faq, i) => {
                                if (i % 2 !== colIndex) return null
                                const open = openIndex === i
                                return (
                                    <div key={faq.question}
                                         className="rounded-xl border border-gray-300 p-5">
                                        <button
                                            type="button"
                                            onClick={() => setOpenIndex(open ? null : i)}
                                            aria-expanded={open}
                                            className="w-full flex items-center gap-4 text-left"
                                        >
                                            <span className="w-9 h-9 shrink-0 rounded-lg bg-white border border-gray-200 flex items-center justify-center text-olive">
                                                <faq.Icon size={16} aria-hidden="true"/>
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
                <div className="mt-14 shrink-0">
                    <p className="text-gray-500 font-Montserrat mb-2">
                        Can&apos;t find what you&apos;re looking for?
                    </p>
                    <OpenModalButton
                        modal="book-a-demo"
                        className="inline-flex items-center gap-2 text-gray-900 font-semibold font-Montserrat hover:text-olive transition-colors"
                    >
                        Talk to our team
                        <FiArrowRight size={16} aria-hidden="true"/>
                    </OpenModalButton>
                </div>
            </div>
        </section>
    )
}

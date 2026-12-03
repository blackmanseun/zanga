'use client'

import React, {useState} from 'react'
import {
    FiArrowRight,
    FiChevronDown,
    FiUsers,
    FiAward,
    FiBriefcase,
    FiLayers,
    FiShare2,
    FiMapPin,
} from 'react-icons/fi'
import type {IconType} from 'react-icons'
import OpenModalButton from '@/components/modal/OpenModalButton'

type FaqItem = {
    Icon: IconType
    question: string
    answer: React.ReactNode
}

const faqs: FaqItem[] = [
    {
        Icon: FiUsers,
        question: 'Who can become a Zanga partner?',
        answer: (
            <><strong>Zanga</strong> works with coaches, facilitators, consultants, training firms, academic
                institutions, professional associations and other organisations that want to use, deliver or
                integrate <strong>Zanga</strong> solutions.</>
        ),
    },
    {
        Icon: FiAward,
        question: 'Do all partners need to be certified?',
        answer: (
            <>Not necessarily. Certification may be required for particular assessments or practitioner roles.
                {' '}<strong>Zanga</strong> will confirm the requirements based on the partnership model.</>
        ),
    },
    {
        Icon: FiBriefcase,
        question: 'Can I use Zanga with my existing clients?',
        answer: (
            <>Yes, subject to the relevant partnership agreement and any certification requirements. Many
                partners integrate <strong>Zanga</strong> into coaching, consulting, leadership-development or
                training engagements.</>
        ),
    },
    {
        Icon: FiLayers,
        question: 'Can Zanga reports be co-branded or white-labelled?',
        answer:
            'Co-branded or white-labelled options may be available for selected products and partnership models. The available format is agreed as part of the commercial arrangement.',
    },
    {
        Icon: FiShare2,
        question: 'Are there reseller or referral opportunities?',
        answer: (
            <>Yes. Depending on the organisation and market, <strong>Zanga</strong> can structure referral,
                delivery, reseller or broader strategic partnerships.</>
        ),
    },
    {
        Icon: FiMapPin,
        question: 'Can an organisation have exclusive rights to a market?',
        answer:
            'Market or geographic arrangements are considered individually and are subject to the nature, scale and commercial terms of the partnership. Exclusivity should not be assumed unless it is explicitly agreed.',
    },
]

export default function PartnerModelsFaq() {
    const [openIndex, setOpenIndex] = useState<number | null>(null)

    return (
        <section
            style={{backgroundColor: 'rgb(250, 248, 246)'}}
            className="md:py-20 py-14 px-4 sm:px-6 lg:px-8">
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
                                    <div key={faq.question} className="rounded-xl border border-gray-300 p-5">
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
                        modal="partner-with-zanga"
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

import React from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { FiCheckCircle, FiArrowRight } from 'react-icons/fi'

const bestFor: string[] = [
    'Recruitment and selection',
    'Role placement',
    'Team development',
    'Leadership and talent development',
    'Coaching and individual development',
]

export default function PsychometricAssessmentsInstrument() {
    return (
        <section
            id="zanga-personality-assessment"
            style={{ backgroundColor: 'rgb(250, 248, 246)' }}
            className="scroll-mt-24 md:py-20 py-14 px-4 sm:px-6 lg:px-8">
            <div className="max-w-7xl mx-auto">
                <span className="text-olive text-sm uppercase tracking-widest font-Montserrat font-semibold">
                    Psychometric Assessment
                </span>

                <div className="max-w-3xl">
                    <h2 className="text-3xl md:text-[2.8rem] font-bold mt-3 mb-6 font-MonaSans leading-tight text-gray-700">
                        Zanga personality <br className="hidden md:block"/> assessment
                    </h2>
                </div>

                <div className="grid md:grid-cols-2 xl:grid-cols-[550px_1fr] gap-10 lg:gap-16 mt-4">
                    <div className="flex flex-col h-full">
                        <p className="text-gray-700 font-semibold font-Montserrat leading-relaxed mb-4">
                            A clearer view of personality and working style.
                        </p>
                        <p className="text-gray-500 font-Montserrat leading-relaxed mb-4">
                            Zanga Personality Assessment is a licensed personality assessment that
                            provides a structured profile of how an individual is likely to approach
                            work and interact with others.
                        </p>
                        <p className="text-gray-500 font-Montserrat leading-relaxed mb-4">
                            It can help organisations understand behavioural preferences, communication
                            style and working approach, providing useful context for recruitment,
                            placement, team development and coaching.
                        </p>
                        <p className="text-gray-700 font-semibold font-Montserrat leading-relaxed mb-8">
                            Zanga Personality Assessment is a licensed assessment instrument.
                        </p>

                        <Link
                            href="#zanga-at-a-glance"
                            className="inline-flex items-center gap-2 bg-terracotta text-white px-7 py-3.5 rounded-md font-semibold text-sm font-Montserrat self-start hover:bg-terracotta/90 transition-colors"
                        >
                            Explore the Assessment
                            <FiArrowRight size={16} aria-hidden="true"/>
                        </Link>
                    </div>

                    <div
                        className="relative overflow-hidden mt-8 lg:mt-0 rounded-2xl p-8 lg:p-10 h-full min-h-[370px]"
                    >
                        <Image
                            src="https://res.cloudinary.com/xdufulll/image/upload/f_auto,q_auto,c_limit,w_1600,h_1600/zanga-site/114"
                            alt=""
                            fill
                            sizes="(min-width: 1280px) 550px, 100vw"
                            className="object-cover"
                        />
                        <div className="absolute inset-0 bg-slate-800/65"/>

                        <div className="relative">
                            <h3 className="text-xl font-bold text-white font-MonaSans mb-6">
                                Best suited for
                            </h3>
                            <ul className="space-y-4">
                                {bestFor.map((item) => (
                                    <li
                                        key={item}
                                        className="flex items-start gap-3 text-gray-200 font-Montserrat leading-relaxed"
                                    >
                                        <FiCheckCircle className="text-olive shrink-0 mt-0.5" size={18} aria-hidden="true"/>
                                        {item}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    )
}

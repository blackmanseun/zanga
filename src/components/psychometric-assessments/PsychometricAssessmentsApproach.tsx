import React from 'react'
import Image from 'next/image'
import BoldZanga from '@/components/ui/BoldZanga'

const steps: { number: string; title: string; text: string }[] = [
    {
        number: '01',
        title: 'Define',
        text: 'Start with the question you are trying to answer. Is this about recruitment, role placement, team development, coaching or another people decision?',
    },
    {
        number: '02',
        title: 'Assess',
        text: 'The individual completes the personality assessment.',
    },
    {
        number: '03',
        title: 'Understand',
        text: 'The assessment produces an individual profile showing behavioural preferences, communication style and working approach.',
    },
    {
        number: '04',
        title: 'Interpret',
        text: "Zanga helps place the results in the context of the person's role, team and working environment where required.",
    },
    {
        number: '05',
        title: 'Apply',
        text: 'Use the insight alongside other relevant evidence to support recruitment, placement, development or team decisions.',
    },
]

export default function PsychometricAssessmentsApproach() {
    return (
        <section
            style={{ backgroundColor: 'rgb(250, 248, 246)' }}
            className="md:py-20 py-14 px-4 sm:px-6 lg:px-8">
            <div className="max-w-7xl mx-auto">
                <span className="text-olive text-sm uppercase tracking-widest font-Montserrat font-semibold">
                    How It Works
                </span>

                <div className="max-w-3xl">
                    <h2 className="text-3xl md:text-[2.8rem] font-bold mt-3 mb-4 font-MonaSans leading-tight text-gray-700">
                        How the Zanga <br className="hidden md:block"/> Personality Assessment works
                    </h2>
                </div>

                <div className="grid md:grid-cols-2 gap-8">
                    <div className="relative mt-8 md:mt-0 min-h-[20rem] rounded-2xl overflow-hidden">
                        <Image
                            src="https://res.cloudinary.com/xdufulll/image/upload/f_auto,q_auto,c_limit,w_1600,h_1600/zanga-site/701"
                            alt="A Zanga facilitator walking an individual through their assessment results"
                            fill
                            sizes="(min-width: 768px) 50vw, 100vw"
                            className="object-cover"
                        />
                    </div>
                    <div className="rounded-2xl border border-gray-200 shadow-sm p-6 sm:p-8 bg-gray-50">
                        <div className="space-y-8">
                            {steps.map((s) => (
                                <div key={s.title} className="flex items-start gap-5">
                                    <span
                                        className="text-5xl sm:text-6xl font-bold text-olive/30 font-MonaSans leading-none shrink-0 w-14 sm:w-16">
                                        {s.number}
                                    </span>
                                    <div>
                                        <h3 className="text-lg font-bold text-gray-900 font-MonaSans mb-2">{s.title}</h3>
                                        <p className="text-gray-500 text-sm font-Montserrat leading-relaxed"><BoldZanga text={s.text}/></p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                </div>
            </div>
        </section>
    )
}

import React from 'react'
import {FiArrowRight} from 'react-icons/fi'
import BoldZanga from '@/components/ui/BoldZanga'
import OpenModalButton from '@/components/modal/OpenModalButton'

const steps: { title: string; text: string }[] = [
    {
        title: 'Apply',
        text: 'Tell us about your practice or organisation, the clients or communities you serve and how you would like to work with Zanga.',
    },
    {
        title: 'Explore Fit',
        text: 'Zanga reviews your interests and objectives to identify the most appropriate partnership model.',
    },
    {
        title: 'Agree the Model',
        text: 'Confirm the scope of collaboration, commercial structure, responsibilities and partnership terms.',
    },
    {
        title: 'Train & Onboard',
        text: 'Complete any required certification or onboarding and gain access to the tools, systems and resources relevant to your partnership.',
    },
    {
        title: 'Deliver & Grow',
        text: 'Begin integrating Zanga into your work and build your practice or partnership through ongoing learning, delivery and collaboration.',
    },
]

export default function PartnerModelsProcess() {
    return (
        <section
            id="process"
            style={{backgroundColor: 'rgb(250, 248, 246)'}}
            className="scroll-mt-24 relative overflow-hidden py-16 md:py-20 px-4 sm:px-6 lg:px-8">
            <div className="absolute inset-0">
                <div className="bg-[#282A30] w-full md:h-[60%] h-[40%]"/>
            </div>
            <div className="relative max-w-7xl mx-auto">
                <div className="mb-10">
                    <span className="text-olive text-sm uppercase tracking-widest font-Montserrat font-semibold">
                        A Clear Route Into the Zanga Ecosystem
                    </span>
                    <h2 className="max-w-2xl text-white text-3xl md:text-[2.75rem] font-bold mt-3 mb-6 font-MonaSans leading-tight">
                        From application to active partnership
                    </h2>
                </div>

                <div>
                    <div className="bg-white rounded-2xl shadow-sm px-6 py-10 sm:px-10 sm:py-12">
                        {steps.map((step, i) => (
                            <div
                                key={step.title}
                                className={`relative flex items-start ${i < steps.length - 1 ? 'pb-8' : ''} before:content-[''] before:h-full before:absolute before:top-0 before:left-[27.5px] before:w-px before:bg-terracotta/15 ${i === steps.length - 1 ? 'before:hidden' : ''}`}
                            >
                                <div
                                    className="step-number text-terracotta flex justify-center items-center min-h-[55px] min-w-[55px] rounded-full text-[18px] font-MonaSans shadow-lg bg-white shrink-0">
                                    {i + 1}
                                </div>
                                <div className="ml-6 mt-2 sm:ml-8 w-full">
                                    <div className="md:grid grid-cols-3 items-center gap-10">
                                        <h5 className="md:text-[17px] text-[16px] font-semibold text-gray-900 font-Montserrat">
                                            {step.title}
                                        </h5>
                                        <p className="col-span-2 text-[16px] text-gray-500 font-Montserrat leading-relaxed mt-2 md:mt-0">
                                            <BoldZanga text={step.text}/>
                                        </p>
                                    </div>
                                    {i < steps.length - 1 && (
                                        <hr className="md:mt-6 mt-4 border-gray-200"/>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="mt-8">
                        <OpenModalButton
                            modal="partner-with-zanga"
                            className="inline-flex items-center gap-1.5 text-terracotta font-semibold text-sm font-Montserrat hover:gap-2.5 transition-all"
                        >
                            Become a Zanga Partner
                            <FiArrowRight size={14} aria-hidden="true"/>
                        </OpenModalButton>
                    </div>
                </div>
            </div>
        </section>
    )
}

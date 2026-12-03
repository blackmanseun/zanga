import React from 'react'
import Image from 'next/image'
import {FiArrowRight} from 'react-icons/fi'
import Reveal from '@/components/ui/Reveal'
import BoldZanga from '@/components/ui/BoldZanga'
import OpenModalButton from '@/components/modal/OpenModalButton'

function Panel({
    src,
    alt,
    className = '',
    objectPosition = '50% 50%',
}: {
    src: string
    alt: string
    className?: string
    objectPosition?: string
}) {
    return (
        <div className={`relative overflow-hidden rounded-2xl bg-gray-100 border border-gray-200 ${className}`}>
            <Image
                src={src}
                alt={alt}
                fill
                sizes="(min-width: 768px) 25vw, 50vw"
                className="object-cover"
                style={{objectPosition}}
            />
        </div>
    )
}

const features: { title: string; text: string }[] = [
    {
        title: 'Built for Practice',
        text: 'Tools, reports and resources designed to support real client engagements.',
    },
    {
        title: 'Contextually Grounded',
        text: 'Assessment insight that considers culture, hierarchy, relationships and workplace norms.',
    },
    {
        title: 'Developed for African Workplaces',
        text: 'A growing evidence base and practitioner ecosystem grounded in African organisational realities.',
    },
    {
        title: 'Flexible Partnership Opportunities',
        text: 'Different ways for professionals and institutions to integrate Zanga into existing services, programmes and markets.',
    },
]

export default function PartnerModelsWhyZanga() {
    return (
        <section
            style={{backgroundColor: 'rgb(250, 248, 246)'}}
            className="md:py-20 py-14 px-4 sm:px-6 lg:px-8"
        >
            <div className="max-w-7xl mx-auto">
                <div className="grid md:grid-cols-2 gap-16 items-center">
                <Reveal>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="flex flex-col gap-4">
                            <Panel
                                src="https://res.cloudinary.com/xdufulll/image/upload/f_auto,q_auto,c_limit,w_1600,h_1600/zanga-site/174"
                                alt="Partners reviewing results together"
                                className="h-[320px]"
                                objectPosition="50% 30%"
                            />
                            <Panel
                                src="https://res.cloudinary.com/xdufulll/image/upload/f_auto,q_auto,c_limit,w_1600,h_1600/zanga-site/109"
                                alt="Colleagues collaborating"
                                className="h-[200px]"
                            />
                        </div>
                        <div className="flex flex-col gap-4">
                            <Panel
                                src="https://res.cloudinary.com/xdufulll/image/upload/f_auto,q_auto,c_limit,w_1600,h_1600/zanga-site/101"
                                alt="A practitioner and client in conversation"
                                className="h-[200px]"
                                objectPosition="50% 20%"
                            />
                            <Panel
                                src="https://res.cloudinary.com/xdufulll/image/upload/f_auto,q_auto,c_limit,w_1600,h_1600/zanga-site/partner-models/8"
                                alt="A practitioner reviewing a report"
                                className="h-[320px]"
                                objectPosition="50% 50%"
                            />
                        </div>
                    </div>
                </Reveal>

                <Reveal delayMs={120}>
                    <span className="text-olive text-sm uppercase tracking-widest font-Montserrat font-semibold">
                        Why Partner With Zanga?
                    </span>
                    <h2 className="text-3xl md:text-[2.8rem] leading-[1.1] font-bold mt-3 mb-6 font-MonaSans text-gray-700">
                        Global standards. Contextual intelligence.
                    </h2>
                    <p className="text-gray-500 text-[16px] font-Montserrat leading-relaxed mb-5">
                        Assessment is most valuable when the insight reflects the environment in which people
                        actually lead, work and interact.
                    </p>
                    <p className="text-gray-500 text-[16px] font-Montserrat leading-relaxed mb-5">
                        <BoldZanga text="Zanga combines structured assessment methodologies with cultural intelligence designed for African and other high-context workplaces."/>
                    </p>
                    <p className="text-gray-500 text-[16px] font-Montserrat leading-relaxed mb-8">
                        For partners, this means access to tools that can strengthen the evidence behind their
                        work while retaining the cultural and organisational context needed to interpret that
                        evidence meaningfully.
                    </p>

                    <OpenModalButton
                        modal="partner-with-zanga"
                        className="inline-flex items-center justify-center gap-2 bg-olive text-white px-8 py-3 rounded-md font-semibold text-base hover:bg-olive/90 transition-colors font-Montserrat"
                    >
                        Explore Our Methodology
                        <FiArrowRight size={16} aria-hidden="true"/>
                    </OpenModalButton>
                </Reveal>
                </div>

                <Reveal>
                    <p className="mt-16 text-xs font-semibold text-olive uppercase tracking-wide font-Montserrat mb-6">
                        What partners gain
                    </p>
                    <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-x-10 gap-y-10">
                        {features.map((feature, i) => (
                            <div key={feature.title}>
                                <p className="text-terracotta/70 text-[18px]">0{i + 1}</p>
                                <span className="block w-8 h-[2px] bg-terracotta mb-3" aria-hidden="true"/>
                                <h3 className="text-gray-900 font-semibold font-MonaSans leading-snug mb-1.5">
                                    {feature.title}
                                </h3>
                                <p className="text-gray-500 text-sm font-Montserrat leading-relaxed">
                                    <BoldZanga text={feature.text}/>
                                </p>
                            </div>
                        ))}
                    </div>
                </Reveal>
            </div>
        </section>
    )
}

import React from 'react'
import Image from 'next/image'
import {FiAward, FiBookOpen, FiDollarSign, FiFileText, FiLayers, FiUsers} from 'react-icons/fi'
import type {IconType} from 'react-icons'
import BoldZanga from '@/components/ui/BoldZanga'

function Panel({
    src,
    alt,
    className = '',
    objectPosition = '[object-position:50%_50%]',
}: {
    src: string
    alt: string
    className?: string
    // Tailwind arbitrary-value object-position utilities (supports responsive
    // prefixes, e.g. "[object-position:50%_32%] md:[object-position:50%_55%]").
    // Inline styles can't take responsive prefixes, so this can't be a plain "x% y%" string.
    objectPosition?: string
}) {
    return (
        <div className={`relative overflow-hidden bg-gray-100 border border-gray-200 ${className}`}>
            <Image
                src={src}
                alt={alt}
                fill
                sizes="(min-width: 768px) 25vw, 50vw"
                className={`object-cover ${objectPosition}`}
            />
        </div>
    )
}

type Benefit = {
    title: string
    description: string
    Icon: IconType
    color: string
}

const benefits: Benefit[] = [
    {
        title: 'Assessment Tools & Reports',
        description:
            'Access culturally intelligent assessments and reports that bring structured evidence into client and organisational work.',
        Icon: FiFileText,
        color: '#c55e36',
    },
    {
        title: 'Certification & Practitioner Development',
        description:
            'Build the knowledge to interpret and apply relevant Zanga assessments, with continuing-learning opportunities where available.',
        Icon: FiAward,
        color: '#a3a748',
    },
    {
        title: 'Practice & Delivery Resources',
        description:
            'Access product guides, assessment resources, reporting materials and client-facing collateral to support delivery.',
        Icon: FiBookOpen,
        color: '#0F3460',
    },
    {
        title: 'Flexible Commercial Models',
        description:
            'Explore partner pricing, assessment credits, delivery arrangements, reseller opportunities or institutional access, depending on the agreement.',
        Icon: FiDollarSign,
        color: '#FDBF12',
    },
    {
        title: 'Co-Branded Solutions',
        description:
            'Integrate selected Zanga solutions into your existing offering through co-branded or white-labelled options where available.',
        Icon: FiLayers,
        color: '#c55e36',
    },
    {
        title: 'Community & Collaboration',
        description:
            'Connect with other practitioners and explore relevant opportunities for professional learning, referrals, joint delivery and business development.',
        Icon: FiUsers,
        color: '#a3a748',
    },
]

export default function PartnerModelsBenefits() {
    return (
        <section
            style={{backgroundColor: 'rgb(250, 248, 246)'}}
            className="md:py-20 py-14 px-4 sm:px-6 lg:px-8">
            <div className="max-w-7xl mx-auto">
                <span className="text-olive text-sm uppercase tracking-widest font-Montserrat font-semibold">
                    Tools, Support and Opportunities to Grow
                </span>

                <div className="max-w-3xl">
                    <h2 className="text-3xl md:text-[2.8rem] font-bold mt-3 mb-6 font-MonaSans leading-tight text-gray-700">
                        What you gain as a <br/> <strong>Zanga</strong> partner
                    </h2>
                    <p className="text-gray-600 text-[16px] font-Montserrat leading-relaxed">
                        The exact benefits depend on your partnership model, but may include:
                    </p>
                </div>

                <div className="grid lg:grid-cols-[550px_1fr] gap-10 lg:gap-16 items-start mt-10">
                    <div>
                        <div>
                            {benefits.map((benefit, i) => (
                                <div key={benefit.title} className="flex gap-4">
                                    <div className="flex flex-col items-center">
                                        <span
                                            className="shrink-0 w-12 h-12 rounded-full bg-white border border-gray-200 shadow-sm flex items-center justify-center"
                                            style={{color: benefit.color}}
                                        >
                                            <benefit.Icon size={22} aria-hidden="true"/>
                                        </span>
                                        {i < benefits.length - 1 && (
                                            <span
                                                className="flex-1 w-px border-l border-dashed border-gray-300 my-1"
                                                aria-hidden="true"
                                            />
                                        )}
                                    </div>
                                    <div className={i < benefits.length - 1 ? 'pb-8' : ''}>
                                        <h3 className="font-bold text-gray-900 font-MonaSans mb-1">{benefit.title}</h3>
                                        <p className="text-sm text-gray-600 font-Montserrat leading-relaxed">
                                            <BoldZanga text={benefit.description}/>
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="mt-8 lg:mt-0 grid grid-cols-2 gap-4">
                        <div className="flex flex-col gap-4">
                            <Panel
                                src="https://res.cloudinary.com/xdufulll/image/upload/f_auto,q_auto,c_limit,w_1600,h_1600/zanga-site/partner-models/301"
                                alt="Partners reviewing results together"
                                className="md:h-96 h-56 rounded-2xl rounded-br-none"
                                objectPosition="[object-position:50%_32%] md:[object-position:50%_55%]"
                            />
                            <Panel
                                src="https://res.cloudinary.com/xdufulll/image/upload/f_auto,q_auto,c_limit,w_1600,h_1600/zanga-site/180"
                                alt="Colleagues working together in an open office"
                                className="md:h-48 h-28 md:w-[50%] w-[80%] ml-auto rounded-2xl rounded-tr-none"
                                objectPosition="[object-position:20%_10%]"
                            />
                        </div>
                        <div className="flex flex-col gap-4">
                            <div
                                className="md:h-20 h-16 rounded-2xl rounded-bl-none bg-terracotta/25 md:w-[30%] w-[50%]"
                                aria-hidden="true"
                            />
                            <Panel
                                src="https://res.cloudinary.com/xdufulll/image/upload/f_auto,q_auto,c_limit,w_1600,h_1600/zanga-site/partner-models/300"
                                alt="A team bringing their hands together in agreement"
                                className="md:h-72 h-36 rounded-2xl rounded-bl-none"
                                objectPosition="[object-position:0%_25%]"
                            />
                            <Panel
                                src="https://res.cloudinary.com/xdufulll/image/upload/f_auto,q_auto,c_limit,w_1600,h_1600/zanga-site/partner-models/302"
                                alt="Practitioners collaborating on a project"
                                className="md:h-48 h-28 rounded-2xl rounded-tl-none md:w-[50%] w-[70%]"
                                objectPosition="[object-position:80%_25%]"
                            />
                        </div>
                    </div>
                </div>
            </div>
        </section>
    )
}

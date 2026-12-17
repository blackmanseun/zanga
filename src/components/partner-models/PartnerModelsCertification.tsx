import React from 'react'
import {FiArrowRight} from 'react-icons/fi'
import BoldZanga from '@/components/ui/BoldZanga'
import OpenModalButton from '@/components/modal/OpenModalButton'

const paragraphs: string[] = [
    'For coaches and practitioners, certification may be an important first step in using Zanga assessments professionally.',
    'Zanga Certification Training develops understanding of the relevant methodologies, assessment tools, interpretation and reporting approaches.',
    'Where required, certification provides the foundation for applying Zanga assessments responsibly and confidently within client engagements.',
    'Continuing professional development, methodology updates and renewal requirements may form part of the ongoing practitioner relationship.',
]

export default function PartnerModelsCertification() {
    return (
        <section id="certification" className="scroll-mt-24 md:py-20 py-14 px-4 sm:px-6 lg:px-8 bg-white">
            <div className="max-w-7xl mx-auto">
                <span className="text-olive text-sm uppercase tracking-widest font-Montserrat font-semibold">
                    Certification
                </span>

                <div className="max-w-3xl">
                    <h2 className="text-3xl md:text-[2.8rem] font-bold mt-3 mb-6 font-MonaSans leading-tight text-gray-700">
                        Build the capability to use <br/> <BoldZanga text="Zanga"/> well
                    </h2>
                </div>

                <div className="grid lg:grid-cols-[550px_1fr] gap-10 lg:gap-16 items-start mt-4">
                    <div>
                        <div className="space-y-5">
                            {paragraphs.map((paragraph) => (
                                <p key={paragraph} className="text-gray-600 font-Montserrat leading-relaxed">
                                    <BoldZanga text={paragraph}/>
                                </p>
                            ))}
                        </div>

                        <div className="mt-10">
                            <OpenModalButton
                                modal="partner-with-zanga"
                                className="inline-flex items-center justify-center gap-2 bg-olive text-white px-7 py-3.5 rounded-md font-semibold text-sm hover:bg-olive/90 transition-colors font-Montserrat"
                            >
                                Explore Zanga Certification
                                <FiArrowRight size={16} aria-hidden="true"/>
                            </OpenModalButton>
                        </div>
                    </div>

                    <div className="relative mt-8 lg:mt-0">
                        <img
                            src="https://res.cloudinary.com/xdufulll/image/upload/f_auto,q_auto,c_limit,w_1600,h_1600/zanga-site/partner-models/302"
                            alt="Zanga practitioners in a certification session"
                            className="w-full h-[20rem] sm:h-[26rem] object-cover rounded-2xl"
                        />
                    </div>
                </div>
            </div>
        </section>
    )
}

import React from 'react'
import {FiArrowRight, FiCheckCircle} from 'react-icons/fi'
import BoldZanga from '@/components/ui/BoldZanga'
import OpenModalButton from '@/components/modal/OpenModalButton'

const arrangements: string[] = [
    'Partner pricing, assessment credits and volume arrangements',
    'Referral, reseller or distribution terms',
    'Institutional licensing and programme access',
    'Co-branded or white-labelled delivery',
    'Geographic or sector coverage',
    'Client relationships and delivery responsibilities',
    'Certification and ongoing support requirements',
]

export default function PartnerModelsCommercial() {
    return (
        <section id="commercial" className="scroll-mt-24 md:py-20 py-14 px-4 sm:px-6 lg:px-8 bg-white">
            <div className="max-w-7xl mx-auto">
                <span className="text-olive text-sm uppercase tracking-widest font-Montserrat font-semibold">
                    Commercial & Market Arrangements
                </span>

                <div className="max-w-3xl">
                    <h2 className="text-3xl md:text-[2.8rem] font-bold mt-3 mb-6 font-MonaSans leading-tight text-gray-700">
                        Flexible arrangements for <br/> different partnership needs
                    </h2>
                </div>

                <div className="grid lg:grid-cols-[550px_1fr] gap-10 lg:gap-16 items-start mt-4">
                    <div>
                        <p className="text-gray-500 font-Montserrat leading-relaxed mb-8">
                            <BoldZanga text="Zanga's partnership arrangements are structured around how each partner intends to use, deliver or distribute its solutions."/>
                        </p>

                        <p className="text-gray-500 font-Montserrat leading-relaxed mb-4">
                            Depending on the model, agreements may address:
                        </p>
                        <ul className="space-y-3 mb-8">
                            {arrangements.map((item) => (
                                <li
                                    key={item}
                                    className="flex items-start gap-3 text-md text-gray-600 font-Montserrat leading-relaxed"
                                >
                                    <FiCheckCircle className="text-olive shrink-0 mt-0.5" size={16} aria-hidden="true"/>
                                    {item}
                                </li>
                            ))}
                        </ul>

                        <p className="text-gray-500 font-Montserrat leading-relaxed mb-10">
                            Specific terms are discussed and agreed during the partnership process.
                        </p>

                        <OpenModalButton
                            modal="partner-with-zanga"
                            className="inline-flex items-center justify-center gap-2 bg-olive text-white px-7 py-3.5 rounded-md font-semibold text-sm hover:bg-olive/90 transition-colors font-Montserrat"
                        >
                            Discuss Your Partnership
                            <FiArrowRight size={16} aria-hidden="true"/>
                        </OpenModalButton>
                    </div>

                    <div className="relative mt-8 lg:mt-0">
                        <img
                            src="https://res.cloudinary.com/xdufulll/image/upload/f_auto,q_auto,c_limit,w_1600,h_1600/zanga-site/86"
                            alt="Partners discussing commercial arrangements"
                            className="object-top w-full h-[12rem] xl:h-[35rem] object-cover rounded-2xl"
                        />
                    </div>
                </div>
            </div>
        </section>
    )
}

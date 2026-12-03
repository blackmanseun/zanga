import React from 'react'
import Link from 'next/link'
import Image from 'next/image'
import Reveal from '@/components/ui/Reveal'
import OpenModalButton from '@/components/modal/OpenModalButton'

const partnerFaces: { src: string; objectPosition?: string }[] = [
    {src: 'https://res.cloudinary.com/xdufulll/image/upload/f_auto,q_auto,c_limit,w_1600,h_1600/zanga-site/partner-models/3'},
    {src: 'https://res.cloudinary.com/xdufulll/image/upload/f_auto,q_auto,c_limit,w_1600,h_1600/zanga-site/partner-models/7', objectPosition: '50% 20%'},
    {src: 'https://res.cloudinary.com/xdufulll/image/upload/f_auto,q_auto,c_limit,w_1600,h_1600/zanga-site/partner-models/2'},
    {src: 'https://res.cloudinary.com/xdufulll/image/upload/f_auto,q_auto,c_limit,w_1600,h_1600/zanga-site/headshot/15', objectPosition: '50% 30%'},
    {src: 'https://res.cloudinary.com/xdufulll/image/upload/f_auto,q_auto,c_limit,w_1600,h_1600/zanga-site/partner-models/5', objectPosition: '50% 30%'},
    {src: 'https://res.cloudinary.com/xdufulll/image/upload/f_auto,q_auto,c_limit,w_1600,h_1600/zanga-site/headshot/16', objectPosition: '50% 8%'},
   ]

export default function PartnerModelsHero() {
    return (
        <section
            style={{backgroundColor: 'rgb(250, 248, 246)'}}
            className="md:py-28 py-14 px-4 sm:px-6 lg:px-8"
        >
            <div
                className="max-w-7xl mx-auto md:grid md:grid-cols-2 md:gap-16 space-y-10 md:space-y-0 items-center">
                <Reveal>
                    <h1 className="text-[2.2rem] md:text-[3rem] leading-[1.1] font-bold mb-6 font-MonaSans text-gray-700">
                        Build with <strong>Zanga</strong>. <br/>
                        <span className="text-olive">Extend what you <br/>already do.</span>
                    </h1>
                    <p className="text-gray-500 text-[16px] font-Montserrat leading-relaxed mb-4">
                        Bring culturally intelligent assessments, leadership tools and people intelligence into
                        your existing practice, programmes or client relationships.
                    </p>
                    <p className="text-gray-500 text-[16px] font-Montserrat leading-relaxed mb-8">
                        Whether you are an independent practitioner, consultancy, training firm, academic
                        institution or professional association, <strong>Zanga</strong> offers flexible ways to work together,
                        strengthen your offering and create new opportunities.
                    </p>
                    <div className="flex flex-col sm:flex-row gap-4">
                        <OpenModalButton
                            modal="partner-with-zanga"
                            className="text-center bg-olive text-white px-8 py-3 rounded-md font-semibold text-base hover:bg-olive/90 transition-colors font-Montserrat"
                        >
                            Become a Zanga Partner
                        </OpenModalButton>
                        <Link
                            href="#models"
                            className="text-center border border-terracotta text-terracotta px-8 py-3 rounded-md font-semibold text-base hover:bg-terracotta hover:text-white transition-colors font-Montserrat"
                        >
                            Explore Partner Models
                        </Link>
                    </div>
                </Reveal>

                <Reveal delayMs={120}>
                    <div className="grid grid-cols-3 gap-3 sm:gap-4">
                        {partnerFaces.map((face, i) => (
                            <div
                                key={face.src}
                                className="relative aspect-square border-2 border-terracotta/50 shadow-[0_10px_20px_-10px_rgba(0,0,0,0.3)]"
                                style={{backgroundColor: '#dcdcd8'}}
                            >
                                <div className="absolute inset-[6%] overflow-hidden">
                                    <Image
                                        src={face.src}
                                        alt={`Zanga partner ${i + 1}`}
                                        fill
                                        sizes="10vw"
                                        className="border border-olive object-cover"
                                        style={{objectPosition: face.objectPosition ?? '50% 22%'}}
                                    />
                                </div>
                            </div>
                        ))}
                    </div>
                </Reveal>
            </div>
        </section>
    )
}

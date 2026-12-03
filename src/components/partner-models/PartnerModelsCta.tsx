import React from 'react'
import Reveal from '@/components/ui/Reveal'
import BoldZanga from '@/components/ui/BoldZanga'
import OpenModalButton from '@/components/modal/OpenModalButton'

export default function PartnerModelsCta() {
    return (
        <section className="md:py-20 py-14 px-4 sm:px-6 lg:px-8 bg-white">
            <div className="max-w-7xl mx-auto">
                <Reveal>
                    <div className="md:rounded-3xl rounded-xl bg-[#282A30] py-10 px-4 md:p-14">
                        <div className="grid md:grid-cols-5 gap-10 items-center">
                            <div className="xl:col-span-2 md:col-span-3">
                                <span className="text-olive text-sm uppercase tracking-widest font-Montserrat font-semibold">
                                    Ready to Partner?
                                </span>
                                <h2 className="text-3xl md:text-[2.5rem] font-bold font-MonaSans leading-[1.1] text-white mt-3 mb-4">
                                    Bring <strong>Zanga</strong> into the <br/>work you already do.
                                </h2>
                                <p className="text-white/60 font-Montserrat leading-relaxed max-w-lg text-md">
                                    <BoldZanga text="Whether you are an independent practitioner, consulting or training firm, academic institution or professional association, Zanga can help you identify the partnership model that fits your goals."/>
                                </p>
                            </div>

                            <div className="xl:col-span-3 md:col-span-2 md:flex flex-col items-end">
                                <p className="text-sm text-white/50 font-Montserrat mb-3">Choose how you&apos;d like to start</p>
                                <div className="flex flex-col sm:flex-row gap-3 mb-3">
                                    <OpenModalButton
                                        modal="partner-with-zanga"
                                        className="bg-olive text-white px-8 py-3 rounded-full font-semibold text-sm hover:bg-olive/90 transition-colors font-Montserrat text-center"
                                    >
                                        Become a Zanga Partner
                                    </OpenModalButton>
                                    <OpenModalButton
                                        modal="partner-with-zanga"
                                        className="border border-white text-white px-8 py-3 rounded-full font-semibold text-sm hover:bg-white hover:text-[#282A30] transition-colors font-Montserrat text-center"
                                    >
                                        Talk to the Partner Team
                                    </OpenModalButton>
                                </div>
                                <p className="text-white/40 font-Montserrat text-sm">
                                    Prefer to talk it through first?{' '}
                                    <OpenModalButton modal="partner-with-zanga" className="text-white hover:text-olive hover:no-underline transition-colors">
                                        Contact our team
                                    </OpenModalButton>
                                </p>
                            </div>
                        </div>
                    </div>
                </Reveal>
            </div>
        </section>
    )
}

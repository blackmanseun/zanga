import React from 'react'
import Reveal from "@/components/ui/Reveal";
import OpenModalButton from "@/components/modal/OpenModalButton";
import Image from "next/image";

const img = (id: string) =>
    `https://res.cloudinary.com/xdufulll/image/upload/f_auto,q_auto,c_limit,w_1600,h_1600/zanga-site/${id}`

const trustedBy = ['Ecobank', 'Sanlam', 'Emoluments Commission of Zambia']

export default function AboutHero() {
    return (
        <section
            style={{backgroundColor: 'rgb(250, 248, 246)'}}
            className="pb-20 pt-12 md:py-24 px-4 sm:px-6 lg:px-8 overflow-hidden">
            <div
                className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
                <Reveal x={-24} y={0}>
                    <h1 className="text-[2.2rem] md:text-[3rem] font-bold leading-tight text-gray-700 font-MonaSans mb-6">
                        Better people <br className="hidden md:block"/> decisions start with <br className="hidden md:block"/> better understanding.
                    </h1>
                    <p className="text-gray-600 text-[16px] md:text-[17px] leading-relaxed font-Montserrat max-w-xl mb-10">
                        <strong>Zanga</strong> is a people and stakeholder intelligence company helping organisations
                        understand how people lead, work, engage and respond within the environments that shape them.

                        <br/>We combine assessment science, workforce and stakeholder data, and cultural intelligence to help
                        organisations make more informed decisions about leadership, talent, teams, employees and the
                        people their organisations affect.
                    </p>
                    <div className="flex flex-col sm:flex-row gap-4">
                        <OpenModalButton
                            modal="book-a-demo"
                            className="md:text-[16px] text-[14px] text-center bg-olive text-white px-8 py-3 rounded-md font-bold hover:bg-olive/90 transition-colors font-Montserrat"
                        >
                            Book a Demo
                        </OpenModalButton>
                        <a
                            href="https://zangametrics.scoreapp.com/"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-center border border-terracotta text-terracotta px-8 py-3 rounded-md font-semibold md:text-[16px] text-[14px] hover:bg-terracotta hover:text-white transition-colors font-Montserrat"
                        >
                            Take a Free Assessment
                        </a>
                    </div>
                </Reveal>
                <Reveal delayMs={120}>
                    <img
                        src={img('clip-7')}
                        className="object-cover w-full h-full"
                    />
                </Reveal>
            </div>
        </section>
    )
}

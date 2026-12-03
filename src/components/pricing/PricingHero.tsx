'use client'

import React from 'react'
import Link from 'next/link'
import Reveal from '@/components/ui/Reveal'
import OpenModalButton from '@/components/modal/OpenModalButton'

const useCases = ['Leadership', 'Hiring', 'Workforce', 'People intelligence']

function Chip({label, active = false}: { label: string; active?: boolean }) {
    return (
        <span
            className={[
                'inline-flex items-center rounded-full border px-4 py-2 text-xs md:text-sm font-semibold font-Montserrat whitespace-nowrap',
                active
                    ? 'bg-olive text-white border-olive'
                    : 'bg-white text-gray-600 border-gray-200',
            ].join(' ')}
        >
      {label}
    </span>
    )
}

function PlusDot() {
    return (
        <span
            aria-hidden="true"
            className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-gray-200 bg-white text-gray-400"
        >
      <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth={2.5}
           strokeLinecap="round">
        <path d="M12 5v14M5 12h14"/>
      </svg>
    </span>
    )
}

function SparkleIcon({className}: { className?: string }) {
    return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
            <path d="M12 0l2.3 8.1L22 12l-9.7 3.9L12 24l-2.3-8.1L2 12l9.7-3.9z"/>
        </svg>
    )
}

export default function PricingHero() {
    return (
        <section
            style={{backgroundColor: 'rgb(250, 248, 246)'}}
            className="relative w-full overflow-hidden px-4 sm:px-6 lg:px-8 font-Montserrat"
        >
            <svg width="0" height="0" className="absolute" aria-hidden="true">
                <defs>
                    {/* Shape 1 — tall left card (longest, gentle lean) */}
                    <clipPath id="card-shape" clipPathUnits="objectBoundingBox">
                        <path
                            d="M0.23,0 L0.77,0 Q1,0 1,0.175 L1,0.595 Q1,0.77 0.781,0.82 L0.219,0.95 Q0,1 0,0.825 L0,0.175 Q0,0 0.23,0 Z"/>
                    </clipPath>
                    {/* Shape 2 — top-right card (shorter, curvier, scoops toward the left) */}
                    <clipPath id="card-shape-2" clipPathUnits="objectBoundingBox">
                        <path
                            d="M0.15,0.03 L0.82,0 Q1,0 1,0.17 L1,0.64 Q1,0.86 0.80,0.93 L0.17,1 Q0,1 0,0.80 L0,0.18 Q0,0.01 0.15,0.03 Z"/>
                    </clipPath>
                    {/* Shape 3 — bottom-right card (mirror of shape 2, scoops toward the right) */}
                    <clipPath id="card-shape-3" clipPathUnits="objectBoundingBox">
                        <path
                            d="M0.85,0.03 L0.18,0 Q0,0 0,0.17 L0,0.64 Q0,0.86 0.20,0.93 L0.83,1 Q1,1 1,0.80 L1,0.18 Q1,0.01 0.85,0.03 Z"/>
                    </clipPath>
                    {/* Shape 4 — curves at the top, slant running right-to-left */}
                    <clipPath id="card-shape-4" clipPathUnits="objectBoundingBox">
                        <path
                            d="M0.77,1 L0.23,1 Q0,1 0,0.825 L0,0.405 Q0,0.23 0.219,0.18 L0.781,0.05 Q1,0 1,0.175 L1,0.825 Q1,1 0.77,1 Z"/>
                    </clipPath>
                </defs>
            </svg>

            <div
                className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 py-16 md:py-24 lg:grid-cols-2 lg:gap-16">
                <Reveal x={-24} y={0}>
                    <h1 className="mt-4 mb-6 text-[2.2rem] font-bold leading-[1.1] text-gray-700 font-MonaSans md:text-[3.1rem]">
                        Clear starting points.{' '}
                        <span className="text-terracotta">Flexible pricing</span> for more complex needs.
                    </h1>
                    <p className="mb-8 max-w-xl text-[16px] leading-relaxed text-gray-600 font-Montserrat md:text-[17px]">
                        Whether you need to assess leadership capability, improve hiring, understand your workforce or
                        build a wider people-intelligence programme, <strong>Zanga</strong> offers clear starting points
                        with pricing that scales with the scope of your organisation and engagement.
                    </p>

                    <div className="mb-8 flex flex-col gap-4 sm:flex-row">
                        <Link
                            href="#start-here"
                            className="rounded-md bg-olive px-8 py-3 text-center text-[14px] font-bold text-white transition-colors hover:bg-olive/90 font-Montserrat md:text-[16px]"
                        >
                            Find the Right Solution
                        </Link>
                        <OpenModalButton
                            modal="book-a-demo"
                            className="rounded-md border border-terracotta px-8 py-3 text-center text-[14px] font-bold text-terracotta transition-colors hover:bg-terracotta/10 font-Montserrat md:text-[16px]"
                        >
                            Talk to Zanga
                        </OpenModalButton>
                    </div>
                </Reveal>

                <Reveal x={24} y={0} delayMs={120}>
                    <div className="relative mx-auto w-full max-w-lg lg:max-w-none">
                        <SparkleIcon
                            className="absolute -top-4 left-[46%] z-10 hidden h-6 w-6 animate-pulse text-terracotta lg:block"/>

                        <div className="grid grid-cols-2 gap-3 sm:gap-4">
                            <div className="flex flex-col gap-3 sm:gap-4">
                                {/* Shape 1 — tall card */}
                                <div className="bg-gray-200 p-px h-56 sm:h-80 [clip-path:url(#card-shape)]">
                                    <div className="bg-olive/40 p-2 h-full [clip-path:url(#card-shape)]">
                                        <img
                                            src="https://res.cloudinary.com/xdufulll/image/upload/f_auto,q_auto,c_limit,w_1600,h_1600/zanga-site/401"
                                            alt="Professional planning and taking notes"
                                            className="h-full w-full object-cover object-left [clip-path:url(#card-shape)]"
                                            loading="lazy"
                                        />
                                    </div>
                                </div>
                                <div className="-mt-16 bg-gray-200 p-px h-48 sm:h-60 [clip-path:url(#card-shape-4)]">
                                    <div className="bg-olive/40 p-2 h-full [clip-path:url(#card-shape-4)]">
                                        <img
                                            src="https://res.cloudinary.com/xdufulll/image/upload/f_auto,q_auto,c_limit,w_1600,h_1600/zanga-site/251"
                                            alt="Professional planning and taking notes"
                                            className="h-full w-full object-cover object-top [clip-path:url(#card-shape-4)]"
                                            loading="lazy"
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="flex flex-col gap-3 sm:gap-4">
                                <div className="bg-gray-200 p-px h-56 sm:h-60 [clip-path:url(#card-shape)]">
                                    <div className="bg-olive/40 p-2 h-full [clip-path:url(#card-shape)]">
                                        <img
                                            src="https://res.cloudinary.com/xdufulll/image/upload/f_auto,q_auto,c_limit,w_1600,h_1600/zanga-site/145"
                                            alt="Professional planning and taking notes"
                                            className="h-full w-full object-cover object-top [clip-path:url(#card-shape)]"
                                            loading="lazy"
                                        />
                                    </div>
                                </div>
                                <div className="-mt-16 bg-gray-200 p-px h-48 sm:h-80 [clip-path:url(#card-shape-4)]">
                                    <div className="bg-olive/40 p-2 h-full [clip-path:url(#card-shape-4)]">
                                        <img
                                            src="https://res.cloudinary.com/xdufulll/image/upload/f_auto,q_auto,c_limit,w_1600,h_1600/zanga-site/158"
                                            alt="Professional planning and taking notes"
                                            className="h-full w-full object-cover [clip-path:url(#card-shape-4)]"
                                            loading="lazy"
                                        />
                                    </div>
                                </div>

                            </div>
                        </div>
                        <div
                            className="absolute left-1/2 top-1/2 hidden h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white shadow-[0_10px_30px_-8px_rgba(31,31,46,0.4)] sm:flex">
                            <svg viewBox="0 0 24 24" className="h-5 w-5 text-olive" fill="none" stroke="currentColor"
                                 strokeWidth={2.5} strokeLinecap="round">
                                <path d="M12 5v14M5 12h14"/>
                            </svg>
                        </div>
                    </div>
                </Reveal>
            </div>
        </section>
    )
}

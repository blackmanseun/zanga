'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import OpenModalButton from '@/components/modal/OpenModalButton'
import { FaRegCheckSquare } from 'react-icons/fa'
import { FiArrowRight, FiChevronLeft, FiChevronRight } from 'react-icons/fi'
import { Swiper, SwiperSlide } from 'swiper/react'
import type { Swiper as SwiperType } from 'swiper'
import { Pagination } from 'swiper/modules'
import 'swiper/css'
import 'swiper/css/pagination'

type Product = {
  name: string
  tagline: string
  bg: string
  description: string
  points?: string[]
  scope?: string
  cta: { label: string; href?: string; modal?: boolean }
}

const products: Product[] = [
  {
    name: 'Fit by Zanga',
    tagline: 'Hiring and candidate intelligence',
    bg: 'bg-terracotta',
    description:
      'Fit engagements are priced according to the assessment pathway, number of candidates, roles and level of reporting required. Typical starting points include:',
    points: [
      'Leadership Competency Assessment — from $35 / person',
      'Clarity 4D Personality Assessment — from $85 / person',
      'Senior or leadership hiring — scoped according to assessment combination',
    ],
    cta: { label: 'Explore Fit by Zanga', href: '/products/fit-by-zanga' },
  },
  {
    name: 'Pulse by Zanga',
    tagline: 'Employee engagement and workforce intelligence',
    bg: 'bg-olive',
    description:
      'Pulse pricing is based on workforce size, survey frequency, reporting requirements and level of customisation. Indicative starting points:',
    points: [
      'Up to 200 employees — from $3,500 / survey cycle',
      '201–499 employees — from $5,000 / survey cycle',
      '500+ employees — custom scope',
    ],
    cta: { label: 'Explore Pulse by Zanga', href: '/products/pulse-by-zanga' },
  },
  {
    name: 'Voice by Zanga',
    tagline: 'Stakeholder listening and case management',
    bg: 'bg-accent',
    description:
      'Voice is priced according to stakeholder groups, intake channels, locations, case-management workflows and reporting requirements.',
    scope: 'Custom scope',
    cta: { label: 'Talk to Zanga About Voice', modal: true },
  },
  {
    name: 'Diligence by Zanga',
    tagline: 'Founder, management and investment intelligence',
    bg: 'bg-secondary',
    description:
      'Diligence is currently available through selected institutional and early-access engagements. Pricing is determined by the number of founders or management teams assessed, the depth of assessment and the investment, lending or portfolio use case.',
    scope: 'Custom scope / early access',
    cta: { label: 'Talk to Zanga About Diligence', modal: true },
  },
]

export default function PricingProducts() {
  const [swiper, setSwiper] = useState<SwiperType | null>(null)

  return (
    <section id="products" className="scroll-mt-24 py-16 md:py-24 px-4 sm:px-6 lg:px-8 bg-white">
      <div className="max-w-7xl mx-auto">
        <div className="max-w-3xl mb-14">
          <span className="text-olive text-sm tracking-widest font-Montserrat font-semibold uppercase">
            Explore Zanga Products
          </span>
          <h2 className="text-3xl md:text-[2.8rem] leading-[1.1] font-bold text-gray-700 mt-3 font-MonaSans">
            Pricing by product
          </h2>
        </div>

        <div className="relative">
          <Swiper
            modules={[Pagination]}
            onSwiper={setSwiper}
            slidesPerView={1}
            spaceBetween={24}
            loop
            pagination={{ clickable: true }}
            breakpoints={{
              768: { slidesPerView: 3 },
            }}
            className="!pb-14 [&_.swiper-pagination-bullet]:bg-gray-300 [&_.swiper-pagination-bullet]:opacity-100 [&_.swiper-pagination-bullet-active]:bg-terracotta"
          >
            {products.map((product) => (
              <SwiperSlide key={product.name} className="!h-auto">
                <div className={`${product.bg} rounded-3xl flex flex-col h-full min-h-[440px]`}>
                  <div className="p-8 pb-6">
                    <h3 className="text-white text-2xl font-bold font-MonaSans mb-2 leading-snug">
                      {product.name}
                    </h3>
                    <p className="text-white/70 text-sm font-Montserrat leading-relaxed">
                      {product.tagline}
                    </p>
                  </div>

                  <div className="border border-slate-200 w-[85%] ml-auto flex-1 bg-white rounded-3xl rounded-tr-none rounded-b-none p-6 flex flex-col">
                    <p className="text-gray-500 text-[13px] font-Montserrat leading-relaxed">
                      {product.description}
                    </p>

                    {product.points && (
                      <ul className="mt-4 flex flex-col gap-3">
                        {product.points.map((point) => (
                          <li key={point} className="flex items-start gap-2.5">
                            <FaRegCheckSquare
                              className="mt-0.5 shrink-0 text-gray-400"
                              size={16}
                              aria-hidden="true"
                            />
                            <span className="text-gray-600 text-[13px] font-Montserrat leading-relaxed">
                              {point}
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}

                    {product.scope && (
                      <p className="mt-4">
                        <span className="inline-block rounded-full bg-gray-100 text-gray-600 text-xs font-semibold font-Montserrat px-3 py-1">
                          {product.scope}
                        </span>
                      </p>
                    )}

                    <div className="mt-auto pt-6">
                      {product.cta.modal ? (
                        <OpenModalButton
                          modal="book-a-demo"
                          className="inline-flex items-center gap-2 text-sm text-gray-900 font-semibold font-Montserrat hover:text-olive transition-colors"
                        >
                          {product.cta.label}
                          <FiArrowRight size={16} aria-hidden="true" />
                        </OpenModalButton>
                      ) : (
                        <Link
                          href={product.cta.href!}
                          className="inline-flex items-center gap-2 text-sm text-gray-900 font-semibold font-Montserrat hover:text-olive transition-colors"
                        >
                          {product.cta.label}
                          <FiArrowRight size={16} aria-hidden="true" />
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              </SwiperSlide>
            ))}
          </Swiper>

          <button
            type="button"
            onClick={() => swiper?.slidePrev()}
            aria-label="Previous products"
            className="absolute left-0 lg:-left-5 top-[calc(50%-1.75rem)] -translate-y-1/2 z-10 w-11 h-11 rounded-full bg-white border border-slate-200 shadow-md flex items-center justify-center text-gray-700 hover:bg-terracotta hover:text-white hover:border-terracotta transition-colors"
          >
            <FiChevronLeft size={20} aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => swiper?.slideNext()}
            aria-label="Next products"
            className="absolute right-0 lg:-right-5 top-[calc(50%-1.75rem)] -translate-y-1/2 z-10 w-11 h-11 rounded-full bg-white border border-slate-200 shadow-md flex items-center justify-center text-gray-700 hover:bg-terracotta hover:text-white hover:border-terracotta transition-colors"
          >
            <FiChevronRight size={20} aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  )
}

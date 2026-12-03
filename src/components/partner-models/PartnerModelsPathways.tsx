'use client'

import React, {useState} from 'react'
import {FiArrowRight, FiBookOpen, FiBriefcase, FiChevronLeft, FiChevronRight, FiUser, FiUsers} from 'react-icons/fi'
import type {IconType} from 'react-icons'
import {Swiper, SwiperSlide} from 'swiper/react'
import type {Swiper as SwiperType} from 'swiper'
import {Pagination} from 'swiper/modules'
import 'swiper/css'
import 'swiper/css/pagination'
import Reveal from '@/components/ui/Reveal'
import BoldZanga from '@/components/ui/BoldZanga'
import OpenModalButton from '@/components/modal/OpenModalButton'

type Pathway = {
    title: string
    tagline: string
    description: string
    bestFor: string
    opportunities?: string
    cta: string
    image: string
    color: string
    Icon: IconType
}

const pathways: Pathway[] = [
    {
        title: 'Coaches & Practitioners',
        tagline: 'Bring evidence into your coaching and development practice.',
        description:
            'Access culturally intelligent assessments, reports and practitioner resources to strengthen coaching, facilitation and leadership-development engagements.',
        bestFor:
            'Executive coaches, leadership coaches, facilitators, organisational-development practitioners and independent consultants.',
        opportunities:
            'Practitioner certification, assessment access, Coach Portal resources and continuing professional development, depending on the agreed model.',
        cta: 'Explore Coach Partnership',
        image: 'https://res.cloudinary.com/xdufulll/image/upload/f_auto,q_auto,c_limit,w_1600,h_1600/zanga-site/126',
        color: '#c55e36',
        Icon: FiUser,
    },
    {
        title: 'Consultancies & Training Firms',
        tagline: 'Bring culturally relevant people intelligence into learning and development.',
        description:
            'Integrate Zanga assessments into executive education, leadership programmes, career development and institutional learning initiatives.',
        bestFor: 'HR consultancies, management consultancies, training firms and organisational-development businesses.',
        opportunities:
            'Delivery partnerships, reseller arrangements, partner pricing, co-branded solutions and joint client engagements, where agreed.',
        cta: 'Explore Business Partnership',
        image: 'https://res.cloudinary.com/xdufulll/image/upload/f_auto,q_auto,c_limit,w_1600,h_1600/zanga-site/120',
        color: '#a3a748',
        Icon: FiBriefcase,
    },
    {
        title: 'Universities & Business Schools',
        tagline: 'Bring culturally relevant people intelligence into learning and development.',
        description:
            'Integrate Zanga assessments into executive education, leadership programmes, career development and institutional learning initiatives.',
        bestFor: 'Universities, business schools, executive-education providers and learning institutions.',
        cta: 'Discuss an Institutional Partnership',
        image: 'https://res.cloudinary.com/xdufulll/image/upload/f_auto,q_auto,c_limit,w_1600,h_1600/zanga-site/129',
        color: '#0F3460',
        Icon: FiBookOpen,
    },
    {
        title: 'Professional Associations',
        tagline: 'Create more value for your members.',
        description:
            'Partner with Zanga to provide relevant assessments, leadership development and professional-learning opportunities to your membership community.',
        bestFor: 'Professional bodies, HR associations, leadership networks and membership organisations.',
        opportunities:
            'Member assessment programmes, professional development, joint learning initiatives and tailored member offerings.',
        cta: 'Discuss an Association Partnership',
        image: 'https://res.cloudinary.com/xdufulll/image/upload/f_auto,q_auto,c_limit,w_1600,h_1600/zanga-site/145',
        color: '#b07a3c',
        Icon: FiUsers,
    },
]

export default function PartnerModelsPathways() {
    const [swiper, setSwiper] = useState<SwiperType | null>(null)

    return (
        <section
            id="models"
            className="scroll-mt-24 py-16 md:py-24 px-4 sm:px-6 lg:px-8 bg-white"
        >
            <div className="max-w-7xl mx-auto">
                <Reveal className="text-center mb-16">
                    <span className="text-olive text-sm uppercase tracking-widest font-Montserrat font-semibold">
                        Different Partners. Different Ways of Working.
                    </span>
                    <h2 className="text-3xl md:text-[2.8rem] leading-[1.1] font-bold text-gray-700 mt-3 font-MonaSans max-w-2xl mx-auto">
                        Find the Right Way to Partner
                    </h2>
                    <p className="text-gray-500 text-[16px] font-Montserrat leading-relaxed mt-5 max-w-2xl mx-auto">
                        <BoldZanga text="Zanga works with professionals and organisations that want to use, deliver, distribute or integrate its solutions into the work they already do."/>
                        {' '}Choose the partnership pathway that best fits your objectives.
                    </p>
                </Reveal>

                <div className="relative">
                    <Swiper
                        modules={[Pagination]}
                        onSwiper={setSwiper}
                        slidesPerView={1}
                        spaceBetween={24}
                        loop
                        pagination={{clickable: true}}
                        breakpoints={{
                            768: {slidesPerView: 2},
                            1024: {slidesPerView: 3},
                        }}
                        className="!pt-2 !pb-14 [&_.swiper-pagination-bullet]:bg-gray-300 [&_.swiper-pagination-bullet]:opacity-100 [&_.swiper-pagination-bullet-active]:bg-terracotta"
                    >
                        {pathways.map((pathway) => (
                            <SwiperSlide key={pathway.title} className="!h-auto">
                                <div className="h-full flex flex-col">
                                    <div
                                        style={{backgroundColor: 'rgb(250, 248, 246)'}}
                                        className="rounded-2xl p-1 overflow-hidden shrink-0 h-48 md:h-56">
                                        <img
                                            src={pathway.image}
                                            alt=""
                                            className="rounded-2xl w-full h-full object-cover object-[25%_30%]"
                                        />
                                    </div>

                                    <div className="relative -mt-24 mx-3 bg-white rounded-2xl shadow-lg border border-gray-100 p-6 flex flex-col flex-1">
                                        <span
                                            className="w-10 h-10 rounded-full flex items-center justify-center mb-4"
                                            style={{backgroundColor: `${pathway.color}1F`, color: pathway.color}}
                                        >
                                            <pathway.Icon size={18} aria-hidden="true"/>
                                        </span>
                                        <h3 className="text-olive text-sm font-semibold font-Montserrat mb-2.5">
                                            {pathway.title}
                                        </h3>
                                        <p className="text-lg font-bold text-gray-700 font-MonaSans mb-1.5 leading-snug">
                                            {pathway.tagline}
                                        </p>
                                        <p className="text-gray-500 text-sm font-Montserrat leading-relaxed mb-5">
                                            <BoldZanga text={pathway.description}/>
                                        </p>

                                        <dl className="space-y-3 mb-6">
                                            <div>
                                                <dt className="text-gray-700 text-[13px] font-bold font-Montserrat mb-0.5">
                                                    Best for
                                                </dt>
                                                <dd className="text-gray-500 text-[13px] font-Montserrat leading-relaxed">
                                                    {pathway.bestFor}
                                                </dd>
                                            </div>
                                            {pathway.opportunities && (
                                                <div>
                                                    <dt className="text-gray-700 text-[13px] font-bold font-Montserrat mb-0.5">
                                                        Partnership opportunities
                                                    </dt>
                                                    <dd className="text-gray-500 text-[13px] font-Montserrat leading-relaxed">
                                                        <BoldZanga text={pathway.opportunities}/>
                                                    </dd>
                                                </div>
                                            )}
                                        </dl>

                                        <OpenModalButton
                                            modal="partner-with-zanga"
                                            className="mt-auto self-start inline-flex items-center gap-1.5 text-terracotta font-semibold text-sm font-Montserrat hover:gap-2.5 transition-all"
                                        >
                                            {pathway.cta}
                                            <FiArrowRight size={14} aria-hidden="true"/>
                                        </OpenModalButton>
                                    </div>
                                </div>
                            </SwiperSlide>
                        ))}
                    </Swiper>

                    <button
                        type="button"
                        onClick={() => swiper?.slidePrev()}
                        aria-label="Previous partner pathways"
                        className="absolute left-0 lg:-left-5 top-[calc(50%-1.75rem)] -translate-y-1/2 z-10 w-11 h-11 rounded-full bg-white border border-slate-200 shadow-md flex items-center justify-center text-gray-700 hover:bg-terracotta hover:text-white hover:border-terracotta transition-colors"
                    >
                        <FiChevronLeft size={20} aria-hidden="true"/>
                    </button>
                    <button
                        type="button"
                        onClick={() => swiper?.slideNext()}
                        aria-label="Next partner pathways"
                        className="absolute right-0 lg:-right-5 top-[calc(50%-1.75rem)] -translate-y-1/2 z-10 w-11 h-11 rounded-full bg-white border border-slate-200 shadow-md flex items-center justify-center text-gray-700 hover:bg-terracotta hover:text-white hover:border-terracotta transition-colors"
                    >
                        <FiChevronRight size={20} aria-hidden="true"/>
                    </button>
                </div>
            </div>
        </section>
    )
}

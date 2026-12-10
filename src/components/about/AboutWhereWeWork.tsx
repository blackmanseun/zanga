import React from 'react'
import Link from 'next/link'
import {FiArrowRight, FiCheckCircle} from 'react-icons/fi'

const organisations: string[] = [
  'Enterprises',
  'SMEs and growth businesses',
  'Financial institutions',
  'Investors and fund managers',
  'Development organisations',
  'Public-sector institutions',
  'Coaches and consultants',
]

export default function AboutWhereWeWork() {
  return (
    <section
      style={{backgroundColor: 'rgb(250, 248, 246)'}}
      className="md:py-20 py-14 px-4 sm:px-6 lg:px-8"
    >
      <div className="max-w-7xl mx-auto">
        <span className="text-olive text-sm uppercase tracking-widest font-Montserrat font-semibold">
          Where We Work
        </span>

        <div className="max-w-3xl">
          <h2 className="text-3xl md:text-[2.8rem] font-bold mt-3 mb-6 font-MonaSans leading-tight text-gray-700">
            Built for organisations making important people decisions.
          </h2>
        </div>

        <div className="grid lg:grid-cols-[550px_1fr] gap-8 md:gap-16 items-stretch mt-4">
          <div>
            <p className="text-gray-500 font-Montserrat leading-relaxed mb-8">
              Zanga works with organisations across sectors and stages, including:
            </p>

            <ul className="space-y-3 mb-8">
              {organisations.map((item) => (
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
              Our solutions can support individual assessments, teams, organisational programmes and
              multi-market engagements.
            </p>

            <Link
              href="/solutions"
              className="inline-flex items-center justify-center gap-2 bg-terracotta text-white px-7 py-3.5 rounded-md font-semibold text-sm hover:bg-terracotta/90 transition-colors font-Montserrat"
            >
              Explore Solutions by Organisation
              <FiArrowRight size={16} aria-hidden="true"/>
            </Link>
          </div>

          <div className="relative mt-8 lg:mt-0 h-64 md:h-80 lg:h-auto">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="https://res.cloudinary.com/xdufulll/image/upload/f_auto,q_auto,c_limit,w_1600,h_1600/zanga-site/204"
              alt="A leadership team reviewing their options together"
              className="absolute inset-0 w-full h-full object-cover rounded-2xl"
            />
          </div>
        </div>
      </div>
    </section>
  )
}

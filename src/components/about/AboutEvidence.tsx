import React from 'react'
import Link from 'next/link'
import {FiArrowRight} from 'react-icons/fi'
import EnterprisesPolaroid from '@/components/enterprises/EnterprisesPolaroid'

const stats = [
  {value: '~1,000', label: 'Pan-African leaders'},
  {value: '20+', label: 'countries'},
  {value: '4', label: 'leadership dimensions'},
]

const dimensions = ['Mindset', 'Relationships', 'Leadership', 'Execution']

export default function AboutEvidence() {
  return (
    <section
      style={{backgroundColor: 'rgb(250, 248, 246)'}}
      className="md:py-20 py-14 px-4 sm:px-6 lg:px-8"
    >
      <div className="max-w-7xl mx-auto">
        <span className="text-olive text-sm uppercase tracking-widest font-Montserrat font-semibold">
          Built on a Growing Evidence Base
        </span>

        <div className="max-w-3xl">
          <h2 className="text-3xl md:text-[2.8rem] font-bold mt-3 mb-6 font-MonaSans leading-tight text-gray-700">
            Understanding how Africa leads and works.
          </h2>
        </div>

        <div className="grid lg:grid-cols-2 gap-10 lg:gap-16 items-center mt-4">
          {/* Left — evidence narrative */}
          <div>
            <p className="text-gray-500 text-[16px] font-Montserrat leading-relaxed">
              Zanga&apos;s work is informed by a growing body of leadership and workforce data from African
              professionals and organisations.
            </p>

            <div className="grid grid-cols-3 gap-3 sm:gap-4 my-8">
              {stats.map((s) => (
                <div key={s.label} className="bg-white rounded-xl border border-gray-200 shadow-sm p-4 text-center">
                  <p className="text-2xl sm:text-3xl font-bold text-gray-900 font-MonaSans">{s.value}</p>
                  <p className="text-xs text-gray-500 font-Montserrat mt-1 leading-tight">{s.label}</p>
                </div>
              ))}
            </div>

            <p className="text-gray-500 text-[16px] font-Montserrat leading-relaxed">
              Our leadership research includes data from nearly 1,000 Pan-African leaders across more than
              20 countries, examining leadership through dimensions including Mindset, Relationships,
              Leadership and Execution.
            </p>

            <div className="flex flex-wrap gap-2 mt-5">
              {dimensions.map((d) => (
                <span
                  key={d}
                  className="inline-flex items-center rounded-full bg-white border border-gray-200 px-4 py-2 text-sm font-semibold text-gray-700 font-Montserrat"
                >
                  {d}
                </span>
              ))}
            </div>

            <p className="text-gray-500 text-[16px] font-Montserrat leading-relaxed mt-6">
              That evidence base continues to inform how we develop our tools, interpret results and
              contribute to a more contextually relevant understanding of leadership and work.
            </p>

            <Link
              href="/resources"
              className="group inline-flex items-center gap-2 mt-8 bg-olive text-white px-7 py-3 rounded-md font-semibold text-base hover:bg-olive/90 transition-colors font-Montserrat"
            >
              Explore Zanga Research
              <FiArrowRight
                size={16}
                aria-hidden="true"
                className="transition-transform duration-300 group-hover:translate-x-0.5"
              />
            </Link>
          </div>

          {/* Right — polaroid collage */}
          <div className="lg:block hidden w-full">
            <div className="relative w-full max-w-[420px] h-[420px] sm:h-[460px] mx-auto">
              <EnterprisesPolaroid
                imgClassName="md:h-[250px] h-[200px] object-bottom"
                src="https://res.cloudinary.com/xdufulll/image/upload/f_auto,q_auto,c_limit,w_1600,h_1600/zanga-site/56"
                className="w-[250px] md:h-[280px] h-[250px] md:top-[-10%] top-0 left-0 md:-rotate-3 z-10"
              />
              <EnterprisesPolaroid
                imgClassName="md:h-[200px] h-[180px]"
                src="https://res.cloudinary.com/xdufulll/image/upload/f_auto,q_auto,c_limit,w_1600,h_1600/zanga-site/77"
                className="object-cover w-[60%] top-[14%] -right-10 rotate-[8deg] z-20"
              />
              <EnterprisesPolaroid
                imgClassName="md:h-[220px] h-[180px] object-cover"
                src="https://res.cloudinary.com/xdufulll/image/upload/f_auto,q_auto,c_limit,w_1600,h_1600/zanga-site/205"
                className="w-[60%] top-[46%] md:left-[-2%] left-2 rotate-[-10deg] z-30"
              />
              <span
                className="animate-pulse absolute right-2 bottom-0 w-14 h-14 rounded-full bg-terracotta/10 border border-terracotta/20"
                aria-hidden="true"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

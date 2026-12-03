import React from 'react'
import Image from 'next/image'

const factors = [
  {
    index: '01',
    title: 'Scale',
    description: 'Number of participants, employees, teams or stakeholder groups.',
  },
  {
    index: '02',
    title: 'Scope',
    description: 'Assessments, surveys, analytics, development or an integrated programme.',
  },
  {
    index: '03',
    title: 'Complexity',
    description: 'Number of roles, functions, locations, markets or cohorts.',
  },
  {
    index: '04',
    title: 'Customisation',
    description: 'Standard solution versus organisation-specific design or reporting.',
  },
  {
    index: '05',
    title: 'Support',
    description: 'Facilitation, interpretation, coaching, implementation or advisory support.',
  },
]

export default function PricingFactors() {
  return (
    <section
      style={{ backgroundColor: 'rgb(250, 248, 246)' }}
      className="py-16 md:py-24 px-4 sm:px-6 lg:px-8"
    >
      <div className="max-w-7xl mx-auto">
        <span className="text-olive text-sm tracking-widest font-Montserrat font-semibold uppercase">
          What Determines Your Investment?
        </span>

        <div className="max-w-3xl">
          <h2 className="text-3xl md:text-[2.8rem] leading-[1.1] font-bold text-gray-700 mt-3 mb-4 font-MonaSans">
            Pricing that reflects what you actually need
          </h2>
          <p className="text-gray-600 font-Montserrat leading-relaxed">
            Rather than forcing every organisation into the same package, corporate and institutional
            engagements are priced around five factors.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8 mt-10">
          <div className="relative mt-8 md:mt-0 min-h-[20rem] rounded-2xl overflow-hidden">
            <Image
              src="https://res.cloudinary.com/xdufulll/image/upload/f_auto,q_auto,c_limit,w_1600,h_1600/zanga-site/253"
              alt="A Zanga facilitator discussing an engagement with a client"
              fill
              sizes="(min-width: 768px) 50vw, 100vw"
              className="object-cover"
            />
          </div>
          <div className="rounded-2xl border border-gray-200 shadow-sm p-6 sm:p-8 bg-gray-50">
            <div className="space-y-8">
              {factors.map((f) => (
                <div key={f.title} className="flex items-start gap-5">
                  <span className="text-5xl sm:text-6xl font-bold text-olive/30 font-MonaSans leading-none shrink-0 w-14 sm:w-16">
                    {f.index}
                  </span>
                  <div>
                    <h3 className="text-lg font-bold text-gray-900 font-MonaSans mb-2">{f.title}</h3>
                    <p className="text-gray-500 text-sm font-Montserrat leading-relaxed">{f.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

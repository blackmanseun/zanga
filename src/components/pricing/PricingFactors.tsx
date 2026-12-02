import React from 'react'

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
        <div className="max-w-3xl mb-14">
          <span className="text-olive text-sm tracking-widest font-Montserrat font-semibold uppercase">
            What Determines Your Investment?
          </span>
          <h2 className="text-3xl md:text-[2.8rem] leading-[1.1] font-bold text-gray-700 mt-3 font-MonaSans">
            Pricing that reflects what you actually need
          </h2>
          <p className="text-gray-600 font-Montserrat leading-relaxed mt-5">
            Rather than forcing every organisation into the same package, corporate and institutional
            engagements are priced around five factors.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
          {factors.map((factor) => (
            <div
              key={factor.title}
              className="bg-white rounded-xl border border-gray-200 p-6 flex flex-col"
            >
              <span className="text-olive font-bold font-MonaSans text-2xl">{factor.index}</span>
              <h3 className="text-lg font-bold text-gray-800 font-MonaSans mt-3 mb-2">{factor.title}</h3>
              <p className="text-sm text-gray-500 font-Montserrat leading-relaxed">{factor.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

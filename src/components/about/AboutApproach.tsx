import React from 'react'
import Image from 'next/image'
import Link from 'next/link'
import {FiArrowRight} from 'react-icons/fi'

const steps: { number: string; title: string; text: string }[] = [
  {
    number: '01',
    title: 'Understand the Question',
    text: 'Start with the decision or organisational challenge that needs to be addressed.',
  },
  {
    number: '02',
    title: 'Gather the Right Insight',
    text: 'Use the appropriate assessment, survey, stakeholder channel or data source.',
  },
  {
    number: '03',
    title: 'Interpret in Context',
    text: 'Look beyond the score or response to understand what the data means within the organisation and environment.',
  },
  {
    number: '04',
    title: 'Turn Insight Into Action',
    text: 'Translate findings into clearer decisions, development priorities or organisational interventions.',
  },
  {
    number: '05',
    title: 'Learn Over Time',
    text: 'Where appropriate, repeat measurement to understand what is changing and where further attention may be needed.',
  },
]

const flow = ['Understand', 'Measure', 'Interpret', 'Act', 'Learn']

export default function AboutApproach() {
  return (
    <section className="bg-white md:py-20 py-14 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <span className="text-olive text-sm uppercase tracking-widest font-Montserrat font-semibold">
          The Zanga Approach
        </span>

        <div className="max-w-3xl">
          <h2 className="text-3xl md:text-[2.8rem] font-bold mt-3 mb-4 font-MonaSans leading-tight text-gray-700">
            Collect the right evidence. Interpret it in context. Use it to act.
          </h2>
          <p className="text-gray-500 text-[16px] font-Montserrat leading-relaxed">
            Across Zanga&apos;s products and services, the underlying approach remains consistent.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8 mt-10">
          <div className="relative mt-2 md:mt-0 min-h-[20rem] rounded-2xl overflow-hidden">
            <Image
              src="https://res.cloudinary.com/xdufulll/image/upload/f_auto,q_auto,c_limit,w_1600,h_1600/zanga-site/89"
              alt="A Zanga facilitator walking a leader through their assessment results"
              fill
              sizes="(min-width: 768px) 50vw, 100vw"
              className="object-cover"
            />
          </div>
          <div className="rounded-2xl border border-gray-200 shadow-sm p-6 sm:p-8 bg-gray-50">
            <div className="space-y-8">
              {steps.map((s) => (
                <div key={s.title} className="flex items-start gap-5">
                  <span className="text-5xl sm:text-6xl font-bold text-olive/30 font-MonaSans leading-none shrink-0 w-14 sm:w-16">
                    {s.number}
                  </span>
                  <div>
                    <h3 className="text-lg font-bold text-gray-900 font-MonaSans mb-2">{s.title}</h3>
                    <p className="text-gray-500 text-sm font-Montserrat leading-relaxed">{s.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Flow + CTA */}
        <div className="mt-12 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            {flow.map((term, i) => (
              <React.Fragment key={term}>
                <span className="inline-flex items-center rounded-full bg-gray-50 border border-gray-200 px-4 py-2 text-sm font-semibold text-gray-700 font-Montserrat">
                  {term}
                </span>
                {i < flow.length - 1 && (
                  <FiArrowRight size={16} className="text-olive shrink-0" aria-hidden="true"/>
                )}
              </React.Fragment>
            ))}
          </div>
          <Link
            href="/products"
            className="inline-flex items-center justify-center gap-2 bg-olive text-white px-7 py-3 rounded-md font-semibold text-base hover:bg-olive/90 transition-colors font-Montserrat shrink-0"
          >
            Explore Our Methodology
            <FiArrowRight size={16} aria-hidden="true"/>
          </Link>
        </div>
      </div>
    </section>
  )
}

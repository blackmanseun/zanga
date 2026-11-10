import React from 'react'
import Link from 'next/link'
import OpenModalButton from '@/components/modal/OpenModalButton'

/* ---------- shared pieces ---------- */

function PriceTable({
  caption,
  headers,
  rows,
}: {
  caption?: string
  headers: [string, string]
  rows: Array<[string, string]>
}) {
  return (
    <div className="rounded-xl border border-gray-200 overflow-hidden bg-white">
      {caption && (
        <div className="px-5 py-3 bg-gray-50 border-b border-gray-200">
          <span className="text-sm font-bold text-gray-700 font-MonaSans">{caption}</span>
        </div>
      )}
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="text-[11px] uppercase tracking-wider text-gray-400 font-semibold font-Montserrat">
            <th className="px-5 py-3 font-semibold">{headers[0]}</th>
            <th className="px-5 py-3 font-semibold text-right">{headers[1]}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(([label, value]) => (
            <tr key={label} className="border-t border-gray-100">
              <td className="px-5 py-3.5 text-sm text-gray-700 font-Montserrat">{label}</td>
              <td className="px-5 py-3.5 text-sm font-semibold text-gray-900 font-Montserrat text-right whitespace-nowrap">
                {value}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function BestFor({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-sm text-gray-500 font-Montserrat mt-6">
      <span className="font-semibold text-gray-700">Best for:</span> {children}
    </p>
  )
}

function StageCtas({ children }: { children: React.ReactNode }) {
  return <div className="flex flex-col sm:flex-row flex-wrap gap-3 mt-7">{children}</div>
}

const primaryCta =
  'text-center bg-olive text-white px-6 py-3 rounded-md font-semibold text-sm hover:bg-olive/90 transition-colors font-Montserrat'
const ghostCta =
  'text-center border border-terracotta text-terracotta px-6 py-3 rounded-md font-semibold text-sm hover:bg-terracotta/10 transition-colors font-Montserrat'

function Stage({
  index,
  tag,
  title,
  children,
}: {
  index: string
  tag: string
  title: string
  children: React.ReactNode
}) {
  return (
    <div className="grid lg:grid-cols-12 gap-8 lg:gap-12">
      <div className="lg:col-span-4">
        <div className="lg:sticky lg:top-28">
          <div className="flex items-center gap-3 mb-3">
            <span className="text-olive font-bold font-MonaSans text-lg">{index}</span>
            <span className="text-olive text-xs tracking-widest font-Montserrat font-semibold uppercase">
              {tag}
            </span>
          </div>
          <h3 className="text-2xl md:text-[1.9rem] font-bold text-gray-700 font-MonaSans leading-tight">
            {title}
          </h3>
        </div>
      </div>
      <div className="lg:col-span-8">{children}</div>
    </div>
  )
}

/* ---------- section ---------- */

export default function PricingSolutions() {
  return (
    <section id="solutions" className="scroll-mt-24 py-16 md:py-24 px-4 sm:px-6 lg:px-8 bg-white">
      <div className="max-w-7xl mx-auto">
        <div className="max-w-3xl mb-16">
          <span className="text-olive text-sm tracking-widest font-Montserrat font-semibold uppercase">
            Choose What You Need to Do
          </span>
          <h2 className="text-3xl md:text-[2.8rem] leading-[1.1] font-bold text-gray-700 mt-3 font-MonaSans">
            Buy individually, or combine into a programme
          </h2>
          <p className="text-gray-600 font-Montserrat leading-relaxed mt-5">
            Zanga solutions can be purchased individually or combined into a wider programme.
          </p>
        </div>

        <div className="space-y-20">
          {/* IDENTIFY */}
          <Stage index="01" tag="Identify" title="Leadership + Psychometrics">
            <p className="text-gray-600 font-Montserrat leading-relaxed mb-2">
              Understand capability, potential and fit before making important people decisions.
            </p>
            <p className="text-gray-500 text-sm font-Montserrat leading-relaxed mb-8">
              Use Zanga assessments for leadership development, recruitment, talent reviews, succession and
              other decisions where understanding the individual matters.
            </p>

            <div className="space-y-6">
              <PriceTable
                caption="Leadership Assessments"
                headers={['Solution', 'Indicative investment']}
                rows={[
                  ['Leadership Competency Assessment', '$35 / person'],
                  ['Zanga 360 Feedback Assessment', '$120 / leader'],
                  ['Leadership & Succession Analytics', '$750 / project or cohort'],
                ]}
              />
              <PriceTable
                caption="Psychometric Assessments"
                headers={['Solution', 'Indicative investment']}
                rows={[
                  ['Personality Assessment (Clarity 4D)', '$85 / person'],
                  ['Team Dynamics Map', '$120 / team'],
                ]}
              />
            </div>

            <p className="text-xs text-gray-400 font-Montserrat mt-4 italic">
              Clarity 4D is a licensed assessment instrument.
            </p>

            <BestFor>
              leadership development, recruitment, role-fit decisions, talent reviews and succession planning.
            </BestFor>

            <StageCtas>
              <Link href="/assessments/leadership-assessments" className={primaryCta}>
                Explore Leadership Assessments
              </Link>
              <Link href="/products/fit-by-zanga" className={ghostCta}>
                Explore Fit by Zanga
              </Link>
            </StageCtas>
          </Stage>

          {/* UNDERSTAND */}
          <Stage index="02" tag="Understand" title="Engagement + Workforce Intelligence">
            <p className="text-gray-600 font-Montserrat leading-relaxed mb-2">
              Understand what your people are experiencing, and what needs attention.
            </p>
            <p className="text-gray-500 text-sm font-Montserrat leading-relaxed mb-8">
              Zanga helps organisations measure employee engagement, culture, sentiment and the factors
              shaping retention and workforce experience.
            </p>

            <PriceTable
              caption="Employee Engagement & Workforce Listening"
              headers={['Organisation size', 'Investment / survey cycle']}
              rows={[
                ['Up to 200 employees', '$3,500'],
                ['201–499 employees', '$5,000'],
                ['500+ employees', 'Custom scope'],
              ]}
            />

            <div className="mt-8 space-y-4 text-sm text-gray-500 font-Montserrat leading-relaxed">
              <p>
                <span className="font-semibold text-gray-700">Available approaches.</span> Annual employee
                engagement surveys, pulse surveys, culture and values assessments, targeted workforce surveys
                and workforce analytics can be configured according to the organisation&apos;s needs.
              </p>
              <p>
                <span className="font-semibold text-gray-700">Standard engagement includes</span> survey
                administration, analysis, organisational reporting and insight. Additional customisation,
                facilitated debriefs, dashboards, recurring measurement and enterprise reporting can be scoped
                separately.
              </p>
            </div>

            <BestFor>
              employee engagement, culture, retention, organisational change and workforce planning.
            </BestFor>

            <StageCtas>
              <Link href="/assessments/workforce-assessments" className={primaryCta}>
                Explore Workforce Assessments
              </Link>
              <Link href="/products/pulse-by-zanga" className={ghostCta}>
                Explore Pulse by Zanga
              </Link>
            </StageCtas>
          </Stage>

          {/* DEVELOP */}
          <Stage index="03" tag="Develop" title="Training + Coaching">
            <p className="text-gray-600 font-Montserrat leading-relaxed mb-2">
              Turn insight into focused development.
            </p>
            <p className="text-gray-500 text-sm font-Montserrat leading-relaxed mb-8">
              Assessment is most valuable when it helps people and organisations improve. Zanga can translate
              assessment findings into development programmes designed around identified leadership, team or
              organisational needs.
            </p>

            <PriceTable
              caption="Available Formats"
              headers={['Format', 'Best suited for']}
              rows={[
                ['Open programmes & masterclasses', 'Individuals and smaller groups'],
                ['Closed corporate programmes', 'Organisation-specific development needs'],
                ['Individual & group coaching', 'Focused development linked to assessment insight'],
                ['Self-paced learning', 'Distributed or larger participant groups'],
                ['Bespoke capability programmes', 'Complex or organisation-wide capability needs'],
              ]}
            />

            <p className="mt-8 text-sm text-gray-500 font-Montserrat leading-relaxed">
              <span className="font-semibold text-gray-700">How programmes are priced.</span> Development
              programmes are scoped according to programme duration, participant numbers, audience seniority,
              level of customisation, facilitation or coaching requirements, and measurement needs.
            </p>

            <BestFor>
              leadership development, capability building, team effectiveness and targeted behavioural
              development.
            </BestFor>

            <StageCtas>
              <Link href="/solutions/develop-stronger-leaders" className={primaryCta}>
                Explore Development Solutions
              </Link>
              <OpenModalButton modal="book-a-demo" className={ghostCta}>
                Request a Programme Quote
              </OpenModalButton>
            </StageCtas>
          </Stage>

          {/* INTEGRATE */}
          <Stage index="04" tag="Integrate" title="Enterprise Programmes">
            <p className="text-gray-600 font-Montserrat leading-relaxed mb-2">
              Connect assessment, intelligence and development into one programme.
            </p>
            <p className="text-gray-500 text-sm font-Montserrat leading-relaxed mb-8">
              For organisations addressing a larger leadership, talent or workforce challenge, Zanga can
              combine multiple solutions into an integrated engagement — one pathway from diagnosis to action
              and follow-up measurement, rather than separate assessments, surveys and programmes.
            </p>

            <div className="rounded-xl border border-gray-200 bg-gray-50 p-6 md:p-8">
              <p className="text-xs uppercase tracking-widest text-gray-400 font-semibold font-Montserrat mb-5">
                An integrated programme could include
              </p>
              <ol className="space-y-0">
                {[
                  ['Assess', 'Leadership, talent or workforce assessment'],
                  ['Understand', 'Capability, engagement or organisational insight'],
                  ['Prioritise', 'Identify the issues requiring action'],
                  ['Develop', 'Targeted development, coaching or organisational intervention'],
                  ['Reassess', 'Follow-up measurement where appropriate'],
                  ['Report', 'Show movement, priorities and next actions'],
                ].map(([step, desc], i, arr) => (
                  <li key={step} className="flex gap-4">
                    <div className="flex flex-col items-center">
                      <span className="w-8 h-8 shrink-0 rounded-full bg-olive text-white text-sm font-bold font-MonaSans flex items-center justify-center">
                        {i + 1}
                      </span>
                      {i < arr.length - 1 && <span className="w-px flex-1 bg-gray-300 my-1" aria-hidden="true" />}
                    </div>
                    <div className={i < arr.length - 1 ? 'pb-6' : ''}>
                      <p className="text-sm font-bold text-gray-800 font-MonaSans uppercase tracking-wide">
                        {step}
                      </p>
                      <p className="text-sm text-gray-500 font-Montserrat mt-0.5">{desc}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>

            <p className="mt-6 text-sm text-gray-500 font-Montserrat leading-relaxed">
              Enterprise programmes are individually scoped.
            </p>

            <BestFor>
              multi-country programmes, leadership pipelines, succession, enterprise-wide capability
              development and integrated talent or workforce strategies.
            </BestFor>

            <StageCtas>
              <OpenModalButton modal="book-a-demo" className={primaryCta}>
                Talk to Us About an Enterprise Programme
              </OpenModalButton>
            </StageCtas>
          </Stage>
        </div>
      </div>
    </section>
  )
}

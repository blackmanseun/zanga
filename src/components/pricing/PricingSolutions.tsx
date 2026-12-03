import React from 'react'
import Link from 'next/link'
import OpenModalButton from '@/components/modal/OpenModalButton'

/* ---------- shared pieces ---------- */

/* Image #1 style multi-column comparison table: warm striped rows, uppercase
   column labels, bold first column. Last column is right-aligned (prices). */
function CompareTable({
                          columns,
                          rows,
                          numericLast = true,
                      }: {
    columns: string[]
    rows: string[][]
    numericLast?: boolean
}) {
    const last = columns.length - 1
    return (
        <div className="overflow-hidden rounded-xl border border-gray-200">
            <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left">
                    <thead>
                    <tr className="bg-terracotta">
                        {columns.map((c, i) => (
                            <th
                                key={c}
                                className={[
                                    'px-5 py-4 text-[11px] font-semibold uppercase tracking-wider text-white/85 font-Montserrat whitespace-nowrap',
                                    i === last && numericLast ? 'text-right' : '',
                                ].join(' ')}
                            >
                                {c}
                            </th>
                        ))}
                    </tr>
                    </thead>
                    <tbody>
                    {rows.map((cells, r) => (
                        <tr
                            key={cells[0]}
                            style={{backgroundColor: r % 2 === 0 ? 'rgb(237, 235, 228)' : 'rgb(247, 245, 240)'}}
                        >
                            {cells.map((cell, i) => (
                                <td
                                    key={i}
                                    className={[
                                        'px-5 py-5 align-top font-Montserrat text-sm',
                                        i === 0 ? 'font-bold text-gray-800 font-MonaSans' : 'text-gray-600',
                                        i === last && numericLast ? 'text-right font-semibold text-terracotta whitespace-nowrap' : '',
                                    ].join(' ')}
                                >
                                    {cell}
                                </td>
                            ))}
                        </tr>
                    ))}
                    </tbody>
                </table>
            </div>
        </div>
    )
}

function BestFor({children}: { children: React.ReactNode }) {
    return (
        <p className="text-sm text-gray-500 font-Montserrat mt-6">
            <span className="font-semibold text-gray-700">Best for:</span> {children}
        </p>
    )
}

function StageCtas({children}: { children: React.ReactNode }) {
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
                   description,
                   children,
               }: {
    index: string
    tag: string
    title: string
    description?: React.ReactNode
    children: React.ReactNode
}) {
    return (
        <div className="grid lg:grid-cols-12 gap-8 lg:gap-12">
            <div className="lg:col-span-4">
                <div>
                    <div className="flex items-center gap-3 mb-3">
                        <span className="text-olive font-bold font-MonaSans text-lg">{index}</span>
                        <span className="text-olive text-xs tracking-widest font-Montserrat font-semibold uppercase">
              {tag}
            </span>
                    </div>
                    <h3 className="text-2xl md:text-[1.9rem] font-bold text-gray-700 font-MonaSans leading-tight">
                        {title}
                    </h3>
                    {description && <div className="mt-5">{description}</div>}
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
                        Buy individually, <br/> or combine into a programme
                    </h2>
                    <p className="text-gray-600 font-Montserrat leading-relaxed mt-5">
                        Zanga solutions can be purchased individually or combined into a wider programme.
                    </p>
                </div>

                <div className="space-y-20">
                    <div>
                        <Stage
                            index="01"
                            tag="Identify"
                            title="Leadership + Psychometrics"
                            description={
                                <>
                                    <p className="text-gray-600 text-[16px] font-Montserrat leading-relaxed mb-2">
                                        Understand capability, potential and fit before making important people
                                        decisions.
                                    </p>
                                    <p className="text-gray-600 text-[16px] font-Montserrat leading-relaxed">
                                        Use Zanga assessments for leadership development, recruitment, talent reviews,
                                        succession
                                        and other decisions where understanding the individual matters.
                                    </p>
                                </>
                            }
                        >
                            <CompareTable
                                columns={['Solution', 'Type', 'Indicative investment']}
                                rows={[
                                    ['Leadership Competency Assessment', 'Leadership', '$35 / person'],
                                    ['Zanga 360 Feedback Assessment', 'Leadership', '$120 / leader'],
                                    ['Leadership & Succession Analytics', 'Leadership', '$750 / project or cohort'],
                                    ['Personality Assessment (Clarity 4D)', 'Psychometric', '$85 / person'],
                                    ['Team Dynamics Map', 'Psychometric', '$120 / team'],
                                ]}
                            />

                            <p className="text-sm text-gray-500 font-Montserrat mt-4 italic">
                                Clarity 4D is a licensed assessment instrument.
                            </p>

                            <BestFor>
                                leadership development, recruitment, role-fit decisions, talent reviews and succession
                                planning.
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
                    </div>

                    <div>
                        <Stage
                            index="02"
                            tag="Understand"
                            title="Engagement + Workforce Intelligence"
                            description={
                                <>
                                    <p className="text-gray-600 text-[16px] font-Montserrat leading-relaxed mb-2">
                                        Understand what your people are experiencing, and what needs attention.
                                    </p>
                                    <p className="text-gray-600 text-[16px] font-Montserrat leading-relaxed">
                                        Zanga helps organisations measure employee engagement, culture, sentiment and
                                        the factors
                                        shaping retention and workforce experience.
                                    </p>
                                </>
                            }
                        >
                            <CompareTable
                                columns={['Organisation size', 'Investment / survey cycle']}
                                rows={[
                                    ['Up to 200 employees', '$3,500'],
                                    ['201–499 employees', '$5,000'],
                                    ['500+ employees', 'Custom scope'],
                                ]}
                            />

                            <div className="mt-8 space-y-4 text-sm text-gray-500 font-Montserrat leading-relaxed">
                                <p>
                                    <span className="font-semibold text-gray-700">Available approaches.</span> Annual
                                    employee
                                    engagement surveys, pulse surveys, culture and values assessments, targeted
                                    workforce surveys
                                    and workforce analytics can be configured according to the organisation&apos;s
                                    needs.
                                </p>
                                <p>
                                    <span
                                        className="font-semibold text-gray-700">Standard engagement includes</span> survey
                                    administration, analysis, organisational reporting and insight. Additional
                                    customisation,
                                    facilitated debriefs, dashboards, recurring measurement and enterprise reporting can
                                    be scoped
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
                    </div>

                    <div>
                        <Stage
                            index="03"
                            tag="Develop"
                            title="Training + Coaching"
                            description={
                                <>
                                    <p className="text-gray-600 text-[16px] font-Montserrat leading-relaxed mb-2">
                                        Turn insight into focused development.
                                    </p>
                                    <p className="text-gray-600 text-[16px] font-Montserrat leading-relaxed">
                                        Assessment is most valuable when it helps people and organisations improve.
                                        Zanga can
                                        translate assessment findings into development programmes designed around
                                        identified
                                        leadership, team or organisational needs.
                                    </p>
                                </>
                            }
                        >
                            <CompareTable
                                numericLast={false}
                                columns={['Format', 'Best suited for']}
                                rows={[
                                    ['Open programmes & masterclasses', 'Individuals and smaller groups'],
                                    ['Closed corporate programmes', 'Organisation-specific development needs'],
                                    ['Individual & group coaching', 'Focused development linked to assessment insight'],
                                    ['Self-paced learning', 'Distributed or larger participant groups'],
                                    ['Bespoke capability programmes', 'Complex or organisation-wide capability needs'],
                                ]}
                            />

                            <p className="mt-8 text-sm text-gray-500 font-Montserrat leading-relaxed">
                                <span
                                    className="font-semibold text-gray-700">How programmes are priced.</span> Development
                                programmes are scoped according to programme duration, participant numbers, audience
                                seniority,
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
                    </div>

                    <div>
                        <Stage
                            index="04"
                            tag="Integrate"
                            title="Enterprise Programmes"
                            description={
                                <p className="text-gray-600 text-[16px] font-Montserrat leading-relaxed">
                                    Connect assessment, intelligence and development into one programme. For
                                    organisations addressing a larger leadership, talent or workforce challenge, Zanga
                                    can combine multiple solutions into an integrated engagement — one pathway from
                                    diagnosis to action and follow-up measurement, rather than separate assessments,
                                    surveys and programmes.
                                </p>
                            }
                        >
                            <div
                                style={{backgroundColor: 'rgb(245, 243, 239)'}}
                                className="rounded-2xl border border-gray-200 shadow-sm px-6 py-8 sm:px-8 sm:py-10"
                            >
                                <p className="text-xs uppercase tracking-widest text-gray-400 font-semibold font-Montserrat mb-6">
                                    An integrated programme could include
                                </p>
                                {[
                                    ['Assess', 'Leadership, talent or workforce assessment'],
                                    ['Understand', 'Capability, engagement or organisational insight'],
                                    ['Prioritise', 'Identify the issues requiring action'],
                                    ['Develop', 'Targeted development, coaching or organisational intervention'],
                                    ['Reassess', 'Follow-up measurement where appropriate'],
                                    ['Report', 'Show movement, priorities and next actions'],
                                ].map(([step, desc], i, arr) => (
                                    <div
                                        key={step}
                                        className={`relative flex items-start ${i < arr.length - 1 ? 'pb-8' : ''} before:content-[''] before:absolute before:top-0 before:left-[27.5px] before:h-full before:w-px before:bg-terracotta/15 ${i === arr.length - 1 ? 'before:hidden' : ''}`}
                                    >
                                        <div
                                            className="relative z-10 text-terracotta flex items-center justify-center min-h-[55px] min-w-[55px] rounded-full text-[18px] font-MonaSans shadow-lg bg-white shrink-0">
                                            {i + 1}
                                        </div>
                                        <div className="ml-6 mt-2 sm:ml-8 w-full">
                                            <div className="md:grid grid-cols-3 items-center gap-8">
                                                <h5 className="text-sm font-bold text-gray-900 font-Montserrat">
                                                    {step}
                                                </h5>
                                                <p className="col-span-2 text-sm text-gray-500 font-Montserrat leading-relaxed mt-2 md:mt-0">
                                                    {desc}
                                                </p>
                                            </div>
                                            {i < arr.length - 1 && <hr className="md:mt-6 mt-4 border-gray-200"/>}
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <BestFor>
                                multi-country programmes, leadership pipelines, succession, enterprise-wide capability
                                development and integrated talent or workforce strategies.
                            </BestFor>

                            <p className="mt-4 text-sm text-gray-500 font-Montserrat leading-relaxed italic">
                                Enterprise programmes are individually scoped.
                            </p>

                            <StageCtas>
                                <OpenModalButton modal="book-a-demo" className={primaryCta}>
                                    Talk to Us About an Enterprise Programme
                                </OpenModalButton>
                            </StageCtas>
                        </Stage>
                    </div>
                </div>
            </div>
        </section>
    )
}

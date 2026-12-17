import React from 'react'
import Reveal from '@/components/ui/Reveal'
import OpenModalButton from '@/components/modal/OpenModalButton'

type Row = {
    assessment: string
    bestFor: string
    measures: string
    completedBy: string
    output: string
}

const rows: Row[] = [
    {
        assessment: 'Zanga personality assessment',
        bestFor: 'Understanding individual personality and working style to support recruitment, placement and development',
        measures: 'Behavioural preferences, communication style and approach to work',
        completedBy: 'The individual being assessed',
        output: 'Individual profile report',
    },
]

const columns: { key: keyof Row; label: string }[] = [
    { key: 'assessment', label: 'Assessment' },
    { key: 'bestFor', label: 'Best for' },
    { key: 'measures', label: 'Measures' },
    { key: 'completedBy', label: 'Completed by' },
    { key: 'output', label: 'Output' },
]

export default function PsychometricAssessmentsGlance() {
    return (
        <section
            id="zanga-at-a-glance"
            style={{ backgroundColor: 'rgb(250, 248, 246)' }}
            className="scroll-mt-24 relative overflow-hidden md:py-20 py-14 px-4 sm:px-6 lg:px-8">
            <div className="absolute inset-0">
                <div className="bg-[#282A30] w-full h-[45%]"/>
            </div>
            <div className="relative max-w-7xl mx-auto">
                <Reveal className="mb-10 md:text-center">
                    <span className="text-olive text-sm uppercase tracking-widest font-Montserrat font-semibold">
                        At a Glance
                    </span>
                    <h2 className="text-3xl md:text-[2.8rem] font-bold mt-3 mb-4 font-MonaSans leading-tight text-white">
                        Zanga Personality Assessment at a Glance
                    </h2>
                    <p className="text-gray-200 font-Montserrat leading-relaxed max-w-2xl md:mx-auto">
                        The Zanga Personality Assessment provides a structured profile of an
                        individual to support a range of people-related decisions.
                    </p>
                </Reveal>

                <Reveal>
                    {/* Table view (md and up) */}
                    <div className="hidden md:block rounded border border-gray-200 bg-white shadow-sm overflow-x-auto">
                        <table className="w-full border-collapse border-t border-b border-slate-300">
                            <thead>
                                <tr className="bg-olive/5">
                                    {columns.map((col) => (
                                        <th
                                            key={col.key}
                                            className="text-left align-top px-5 py-4 text-xs uppercase tracking-widest font-Montserrat font-semibold text-gray-700 whitespace-nowrap"
                                        >
                                            {col.label}
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {rows.map((row) => (
                                    <tr key={row.assessment} className="bg-olive-dark/15 border-t border-b border-slate-300">
                                        <td className="px-5 py-5 align-top min-w-[220px] text-gray-800 font-Montserrat font-semibold text-sm leading-relaxed">
                                            {row.assessment}
                                        </td>
                                        <td className="px-5 py-5 align-top min-w-[240px] text-gray-600 font-Montserrat text-sm leading-relaxed">
                                            {row.bestFor}
                                        </td>
                                        <td className="px-5 py-5 align-top min-w-[260px] text-gray-600 font-Montserrat text-sm leading-relaxed">
                                            {row.measures}
                                        </td>
                                        <td className="px-5 py-5 align-top min-w-[220px] text-gray-600 font-Montserrat text-sm leading-relaxed">
                                            {row.completedBy}
                                        </td>
                                        <td className="px-5 py-5 align-top min-w-[220px] text-gray-600 font-Montserrat text-sm leading-relaxed">
                                            {row.output}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {/* Stacked cards (mobile only) */}
                    <div className="md:hidden space-y-4">
                        {rows.map((row) => (
                            <div
                                key={row.assessment}
                                className="rounded-xl border border-gray-200 bg-white shadow-sm overflow-hidden"
                            >
                                <div className="px-5 py-4 bg-olive-dark/15">
                                    <h3 className="text-gray-800 font-Montserrat font-semibold text-[15px] leading-snug">
                                        {row.assessment}
                                    </h3>
                                </div>
                                <dl className="divide-y divide-gray-100">
                                    {columns
                                        .filter((col) => col.key !== 'assessment')
                                        .map((col) => (
                                            <div key={col.key} className="px-5 py-4">
                                                <dt className="text-xs uppercase tracking-widest font-Montserrat font-semibold text-gray-400 mb-1">
                                                    {col.label}
                                                </dt>
                                                <dd className="text-sm text-gray-600 font-Montserrat leading-relaxed">
                                                    {row[col.key]}
                                                </dd>
                                            </div>
                                        ))}
                                </dl>
                            </div>
                        ))}
                    </div>
                </Reveal>

                <Reveal>
                    <div className="mt-12">
                        <div className="grid md:grid-cols-[1fr_auto] gap-6 items-center text-left">
                            <div>
                                <h3 className="text-[20px] font-bold font-MonaSans text-[#282A30] mb-2">
                                    Not sure whether Zanga Personality Assessment is right for your decision?
                                </h3>
                                <p className="text-black/60 font-Montserrat leading-relaxed max-w-lg md:mx-0 mx-auto">
                                    Tell us what you are trying to understand and the Zanga team can help
                                    you determine whether the assessment is appropriate.
                                </p>
                            </div>
                            <div className="flex flex-col sm:flex-row gap-4">
                                <OpenModalButton
                                    modal="book-a-demo"
                                    className="text-[14px] text-center bg-olive text-white px-8 py-2.5 rounded-md font-bold hover:bg-olive/90 transition-colors font-Montserrat"
                                >
                                    Talk to Zanga
                                </OpenModalButton>
                            </div>
                        </div>
                    </div>
                </Reveal>
            </div>
        </section>
    )
}

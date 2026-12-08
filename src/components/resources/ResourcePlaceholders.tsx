import React from 'react'

type Sample = {
  icon: string
  category: string
  title: string
  description: string
  partnerOnly: boolean
}

const SAMPLES: Sample[] = [
  {
    icon: '📊',
    category: 'Report',
    title: 'The State of African Leadership 2026',
    description:
      'A data-driven look at how leaders across the continent are building confidence, culture, and performance.',
    partnerOnly: false,
  },
  {
    icon: '🛠️',
    category: 'Toolkit',
    title: 'Team Performance Diagnostic Toolkit',
    description: 'Ready-to-use templates and worksheets to assess and strengthen any team in a week.',
    partnerOnly: false,
  },
  {
    icon: '📁',
    category: 'Case Study',
    title: 'Scaling Culture at a Pan-African Bank',
    description: 'How one of the region’s largest banks aligned 4,000 people around a shared leadership standard.',
    partnerOnly: true,
  },
  {
    icon: '🎥',
    category: 'Webinar',
    title: 'Coaching for Confidence — Partner Masterclass',
    description: 'An exclusive recorded session for approved partners on turning assessment results into coaching plans.',
    partnerOnly: true,
  },
]

/**
 * Preview cards shown while the resource library is still being populated, so the
 * design of both general and partner-only resources is visible. These are samples
 * — not downloadable — and disappear automatically once real resources exist.
 */
export default function ResourcePlaceholders() {
  return (
    <div>
      <div className="mb-8 flex flex-wrap items-center gap-3">
        <h2 className="font-MonaSans text-xl font-bold text-gray-900">Resources are on their way</h2>
        <span className="rounded-full bg-gray-100 px-2.5 py-0.5 font-Montserrat text-xs font-semibold uppercase tracking-wide text-gray-500">
          Preview
        </span>
      </div>
      <div className="grid grid-cols-1 gap-7 md:grid-cols-2">
        {SAMPLES.map((s) => (
          <div
            key={s.title}
            className="flex gap-5 rounded-xl border border-dashed border-gray-200 bg-gray-50/70 p-7"
          >
            <div className="shrink-0 text-4xl opacity-80">{s.icon}</div>
            <div className="flex-1">
              <div className="mb-2 flex items-center gap-2">
                <span className="font-Montserrat text-xs font-semibold uppercase tracking-wider text-highlight">
                  {s.category}
                </span>
                {s.partnerOnly && (
                  <span className="rounded-full bg-olive/15 px-2 py-0.5 font-Montserrat text-xs font-semibold text-olive-dark">
                    Partner only
                  </span>
                )}
              </div>
              <h3 className="mb-2 font-MonaSans font-bold leading-snug text-gray-900">{s.title}</h3>
              <p className="mb-4 font-Montserrat text-sm leading-relaxed text-gray-500">{s.description}</p>
              <span className="font-Montserrat text-sm font-semibold text-gray-400">Available soon</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

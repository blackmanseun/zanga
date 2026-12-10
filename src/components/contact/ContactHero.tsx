import React from 'react'
import { HiEnvelope, HiMapPin, HiPhone, HiSparkles } from 'react-icons/hi2'

const MAPS_QUERY =
  'https://www.google.com/maps/search/?api=1&query=AfricaWorks+4+Bishops+Road+Lusaka'

const CARDS = [
  {
    icon: HiEnvelope,
    title: 'Email us',
    description: "We'll respond within one business day.",
    action: { label: 'commercial@zangametrics.com', href: 'mailto:commercial@zangametrics.com', external: false },
  },
  {
    icon: HiMapPin,
    title: 'Visit us',
    description: 'AfricaWorks, 4 Bishops Rd, Lusaka.',
    action: { label: 'View on Google Maps', href: MAPS_QUERY, external: true },
  },
  {
    icon: HiPhone,
    title: 'Call us',
    description: 'Mon–Fri, 8am to 5pm CAT.',
    action: { label: '+260 764 104 552', href: 'tel:+260764104552', external: false },
  },
]

export default function ContactHero() {
  return (
    <section
      className="px-6 py-20 md:py-28"
      style={{
        backgroundColor: '#FAF8F6',
        backgroundImage: `
          linear-gradient(rgba(26, 26, 46, 0.05) 1px, transparent 1px),
          linear-gradient(90deg, rgba(26, 26, 46, 0.05) 1px, transparent 1px)
        `,
        backgroundSize: '48px 48px',
      }}
    >
      <div className="max-w-5xl mx-auto lg:px-6">
        {/* Centered heading block */}
        <div className="text-center mb-16">
          <div className="inline-flex gap-2 px-6 py-2.5 items-center justify-center rounded-xl bg-white border border-gray-200 shadow-sm mb-6">
            <span className="font-Montserrat text-sm font-semibold text-terracotta">Reach out to us</span>
            <HiSparkles className="w-4 h-4 text-terracotta" aria-hidden="true" />
          </div>
          <h1 className="font-MonaSans text-gray-900 text-4xl md:text-6xl font-bold leading-tight tracking-tight mb-4">
            Contact Our Team
          </h1>
          <p className="font-Montserrat text-gray-500 text-lg leading-relaxed max-w-xl mx-auto">
            Tell us what you&apos;re working on and we&apos;ll point you to the right solution.
          </p>
        </div>

        {/* Contact cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {CARDS.map(({ icon: Icon, title, description, action }) => (
            <div
              key={title}
              className="bg-white rounded-2xl border border-gray-200 p-6 hover:shadow-md hover:border-gray-300 transition-all duration-200"
            >
              <div className="w-10 h-10 rounded-lg border border-gray-200 flex items-center justify-center mb-7">
                <Icon className="w-[18px] h-[18px] text-gray-600" aria-hidden="true" />
              </div>

              <h3 className="font-MonaSans text-gray-900 font-bold text-base mb-1.5">{title}</h3>
              <p className="font-Montserrat text-gray-500 text-sm mb-5 leading-relaxed">{description}</p>

              <a
                href={action.href}
                {...(action.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                className="font-Montserrat text-terracotta font-semibold text-sm underline underline-offset-2 decoration-terracotta/30 hover:decoration-terracotta transition-colors"
              >
                {action.label}
              </a>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

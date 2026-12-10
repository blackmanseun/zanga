import React from 'react'
import ContactForm from '@/components/contact/ContactForm'

export default function ContactFormSection() {
  return (
    <section className="bg-white py-20 px-6">
      <div className="max-w-7xl mx-auto lg:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-14 items-start">
          {/* Left — intro */}
          <div className="lg:pt-4">
            <p className="font-Montserrat text-highlight text-sm font-semibold uppercase tracking-widest mb-4">
              Get in touch
            </p>
            <h2 className="font-MonaSans text-gray-900 text-3xl md:text-[2.5rem] font-bold leading-[1.1] tracking-tight mb-5">
              Start a conversation
              <br />
              with Zanga
            </h2>
            <p className="font-Montserrat text-gray-500 text-base leading-relaxed max-w-md">
              Whether you&apos;re ready to start or just exploring options, tell us about your
              organisation and we&apos;ll respond within one business day.
            </p>
          </div>

          {/* Right — form card */}
          <div className="bg-white rounded-2xl border border-gray-200 p-8">
            <ContactForm />
          </div>
        </div>
      </div>
    </section>
  )
}

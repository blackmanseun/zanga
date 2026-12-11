import React from 'react'

export default function AboutMissionVision() {
  return (
    <section className="bg-white md:py-20 py-14 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="max-w-3xl md:mb-12 mb-8">
          <span className="text-olive text-sm uppercase tracking-widest font-Montserrat font-semibold">
            Mission &amp; Vision
          </span>
          <h2 className="text-3xl md:text-[2.8rem] font-bold text-gray-700 mt-3 mb-4 font-MonaSans leading-tight">
            What we&apos;re here to do.
          </h2>
          <p className="text-gray-500 text-[16px] md:text-lg font-Montserrat leading-relaxed">
            Our mission and vision — and the context that shapes how we pursue them.
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-6 items-stretch">
          {/* Left — Built in Africa image card */}
        <div className="relative flex rounded-2xl overflow-hidden min-h-[460px]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="https://res.cloudinary.com/xdufulll/image/upload/f_auto,q_auto,c_limit,w_1600,h_1600/zanga-site/202"
            alt="Zanga's work across African organisations"
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-primary/95 via-primary/85 to-primary/40" aria-hidden="true"/>
          <div className="relative mt-auto p-8 sm:p-10">
            <h2 className="text-white text-2xl sm:text-[1.75rem] font-bold font-MonaSans leading-snug mb-2">
              Built in Africa. Relevant Beyond Africa.
            </h2>
            <p className="text-white font-semibold font-Montserrat mb-4">
              Zanga&apos;s roots shape how we think about people.
            </p>
            <div className="space-y-3 text-white/75 text-sm font-Montserrat leading-relaxed">
              <p>
                Africa contains extraordinary cultural, organisational and economic diversity. We therefore
                do not treat &ldquo;African context&rdquo; as one uniform experience.
              </p>
              <p>
                Instead, our approach recognises that culture and context vary between countries,
                organisations, sectors, communities and even teams.
              </p>
              <p>
                The principles behind that approach are also relevant beyond Africa, particularly in other
                high-context environments where relationships, hierarchy and indirect communication
                influence how people work and lead.
              </p>
            </div>
          </div>
        </div>

        {/* Right — Mission + Vision stacked */}
        <div className="flex flex-col gap-6">
          <div className="flex-1 rounded-2xl bg-gray-100 p-8 sm:p-10 flex flex-col justify-center min-h-[200px]">
            <h2 className="text-2xl font-bold text-gray-900 font-MonaSans mb-4">Our Mission</h2>
            <p className="text-gray-600 text-[16px] md:text-lg font-Montserrat leading-relaxed">
              To provide organisations with the tools and intelligence they need to identify, develop and
              retain exceptional people who create value for their businesses, teams and communities.
            </p>
          </div>

          <div className="flex-1 rounded-2xl bg-olive p-8 sm:p-10 flex flex-col justify-center min-h-[200px]">
            <h2 className="text-2xl font-bold text-white font-MonaSans mb-4">Our Vision</h2>
            <p className="text-white/90 text-[16px] md:text-lg font-Montserrat leading-relaxed">
              To build a leading global people-intelligence company rooted in the realities of the markets
              we understand best.
            </p>
          </div>
        </div>
      </div>
      </div>
    </section>
  )
}

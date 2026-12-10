import React from 'react'

const beliefs: { title: string; text: string }[] = [
  {
    title: 'Ubuntu',
    text: 'People exist within relationships, teams and communities. Understanding the individual means understanding some of the context around them.',
  },
  {
    title: 'Value Creation',
    text: 'Insight should lead somewhere. We focus on helping organisations turn data into better decisions and meaningful action.',
  },
  {
    title: 'Excellence',
    text: 'We aim for rigour in how we assess, analyse, interpret and deliver.',
  },
  {
    title: 'Ownership',
    text: 'Better organisations are built when people understand their role, take responsibility and act on what the evidence shows.',
  },
  {
    title: 'Balance',
    text: 'Strong organisations need both performance and humanity, evidence and judgement, global standards and local context.',
  },
]

export default function AboutBeliefs() {
  return (
    <section
      style={{backgroundColor: 'rgb(250, 248, 246)'}}
      className="relative overflow-hidden py-16 md:py-20 px-4 sm:px-6 lg:px-8"
    >
      <div className="absolute inset-0">
        <div className="bg-[#282A30] w-full md:h-[55%] h-[35%]"/>
      </div>
      <div className="relative max-w-7xl mx-auto">
        <div className="mb-10">
          <span className="text-olive text-sm uppercase tracking-widest font-Montserrat font-semibold">
            What We Believe
          </span>
          <h2 className="max-w-2xl text-white text-3xl md:text-[2.75rem] font-bold mt-3 font-MonaSans leading-tight">
            The principles behind how we work.
          </h2>
        </div>

        <div className="bg-white rounded-2xl shadow-sm px-6 py-10 sm:px-10 sm:py-12">
          {beliefs.map((b, i) => (
            <div
              key={b.title}
              className={`relative flex items-start ${i < beliefs.length - 1 ? 'pb-8' : ''} before:content-[''] before:h-full before:absolute before:top-0 before:left-[27.5px] before:w-px before:bg-terracotta/15 ${i === beliefs.length - 1 ? 'before:hidden' : ''}`}
            >
              <div className="step-number text-terracotta flex justify-center items-center min-h-[55px] min-w-[55px] rounded-full text-[18px] font-MonaSans shadow-lg bg-white shrink-0">
                {i + 1}
              </div>
              <div className="ml-6 mt-2 sm:ml-8 w-full">
                <div className="md:grid grid-cols-3 items-center gap-10">
                  <h5 className="md:text-[17px] text-[16px] font-semibold text-gray-900 font-Montserrat">
                    {b.title}
                  </h5>
                  <p className="col-span-2 text-[16px] text-gray-500 font-Montserrat leading-relaxed mt-2 md:mt-0">
                    {b.text}
                  </p>
                </div>
                {i < beliefs.length - 1 && <hr className="md:mt-6 mt-4 border-gray-200"/>}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

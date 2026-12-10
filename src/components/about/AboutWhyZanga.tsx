import React from 'react'
import Image from 'next/image'
import Reveal from '@/components/ui/Reveal'

function Panel({
                   src,
                   alt,
                   className = '',
                   objectPosition = '50% 50%',
               }: {
    src: string
    alt: string
    className?: string
    objectPosition?: string
}) {
    return (
        <div className={`relative overflow-hidden rounded-2xl bg-gray-100 border border-gray-200 ${className}`}>
            <Image
                src={src}
                alt={alt}
                fill
                sizes="(min-width: 768px) 25vw, 50vw"
                className="object-cover"
                style={{objectPosition}}
            />
        </div>
    )
}

const img = (id: string) =>
    `https://res.cloudinary.com/xdufulll/image/upload/f_auto,q_auto,c_limit,w_1600,h_1600/zanga-site/${id}`

export default function AboutWhyZanga() {
    return (
        <section className="bg-white md:py-20 py-14 px-4 sm:px-6 lg:px-8">
            <div className="max-w-7xl mx-auto grid md:grid-cols-2 gap-16 items-stretch">
                {/* Left — copy */}
                <Reveal>
          <span className="text-olive text-sm uppercase tracking-widest font-Montserrat font-semibold">
            Why Zanga Exists
          </span>
                    <h2 className="text-3xl md:text-[2.8rem] leading-[1.1] font-bold mt-3 mb-6 font-MonaSans text-gray-700">
                        People data without context only tells part of the story.
                    </h2>

                    <div className="space-y-5 text-gray-500 text-[16px] font-Montserrat leading-relaxed">
                        <p>
                            Many of the tools organisations use to understand people were developed in environments
                            very different from the ones in which African organisations operate.
                        </p>
                        <p>
                            Yet hierarchy, relationships, communication norms, community, authority and cultural
                            expectations can all influence how people lead, work and express themselves.
                        </p>
                        <p className="text-gray-700 font-semibold">That matters.</p>
                    </div>

                    <div
                        className="mt-6 border-l-4 border-olive pl-5 space-y-2 text-gray-600 text-[16px] font-Montserrat leading-relaxed">
                        <p>A leader who appears reserved may not lack confidence.</p>
                        <p>An employee who does not openly criticise management may not be engaged.</p>
                        <p>A stakeholder who does not submit a formal complaint may still be deeply dissatisfied.</p>
                    </div>

                    <p className="mt-6 text-gray-500 text-[16px] font-Montserrat leading-relaxed">
                        Zanga was created around a simple belief:{' '}
                        <strong className="text-gray-800">
                            To understand people well, you have to understand the context in which they operate.
                        </strong>
                    </p>
                    <p className="mt-4 text-gray-500 text-[16px] font-Montserrat leading-relaxed">
                        That belief shapes how we assess, listen, interpret and turn people data into insight.
                    </p>
                </Reveal>

                {/* Right — image collage */}
                <Reveal delayMs={120} className="h-full">
                    <div className="grid grid-cols-2 gap-4 md:h-full">
                        <div className="flex flex-col gap-4 md:h-full">
                            <Panel
                                src={img('500')}
                                alt="A team celebrating over their annual report findings"
                                className="h-64 md:h-auto md:flex-[1.6]"
                            />
                            <Panel
                                src={img('144')}
                                alt="A worker on site carrying rolled-up plans"
                                className="h-40 md:h-auto md:flex-[1]"
                            />
                        </div>
                        <div className="flex flex-col gap-4 md:h-full">
                            <Panel
                                src={img('501')}
                                alt="A diverse team reviewing documents together in the office"
                                className="h-40 md:h-auto md:flex-[1]"
                            />
                            <Panel
                                src={img('160')}
                                alt="A leader holding a folder of assessment findings"
                                className="h-64 md:h-auto md:flex-[1.6]"
                                objectPosition="50% 20%"
                            />
                        </div>
                    </div>
                </Reveal>
            </div>
        </section>
    )
}

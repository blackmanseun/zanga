import React from 'react'

const HERO_IMAGE =
    'https://res.cloudinary.com/xdufulll/image/upload/f_auto,q_auto,c_fill,g_auto,w_1920,h_1080/zanga-site/109'

export default function ShopHero() {
    return (
        <section className="bg-white px-4 pt-6 pb-2 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-7xl">
                <div
                    className="relative flex min-h-[220px] flex-col justify-between overflow-hidden rounded-3xl text-white md:min-h-[300px]"
                    style={{
                        backgroundImage: `url('${HERO_IMAGE}')`,
                        backgroundSize: 'cover',
                        backgroundPosition: 'center',
                    }}
                >

                    <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/35 to-black/80"/>

                    <div className="relative p-8">
                        <h1 className="max-w-3xl font-MonaSans text-4xl font-bold leading-[1.05] tracking-tight md:text-7xl">
                            Digital tools <br className="hidden md:block"/> and reports
                        </h1>
                        <div className="mt-6 flex max-w-xl items-start gap-3">
                            <p className="font-Montserrat text-base leading-relaxed text-white/85">
                                Buy and download Zanga toolkits, reports, and templates. <br className="hidden md:block"/>
                                Approved partners see partner-only materials and pricing.
                            </p>
                        </div>
                    </div>

                    <div className="relative gap-3 p-8 pb-12">
                        <div className="flex items-center gap-3">
                            <a
                                href="#products"
                                className="rounded-full bg-white px-8 py-3.5 font-Montserrat text-sm font-semibold text-gray-900 transition-colors hover:bg-white/90"
                            >
                                Start shopping
                            </a>

                        </div>
                    </div>
                </div>
            </div>
        </section>
    )
}

import React from 'react'
import Link from 'next/link'
import { FiArrowRight } from 'react-icons/fi'
import { getPayload } from 'payload'
import config from '@payload-config'
import Reveal from '@/components/ui/Reveal'
import BoldZanga from '@/components/ui/BoldZanga'
import ProductThumb from '@/components/shop/ProductThumb'

type InsightRow = {
  id: string
  title: string
  excerpt?: string | null
  category?: string | null
  author?: string | null
}

async function latestInsights(): Promise<InsightRow[]> {
  try {
    const payload = await getPayload({ config })
    const res = await payload.find({
      collection: 'insights',
      sort: '-createdAt',
      limit: 12,
      depth: 0,
      overrideAccess: true,
    })
    // Only published, public insights — partner-only ones live in the dashboard.
    return (res.docs as unknown as (InsightRow & { published?: boolean; accessLevel?: string })[])
      .filter((i) => i.published !== false && i.accessLevel !== 'partner-only')
      .slice(0, 4)
      .map((i) => ({ ...i, id: String(i.id) }))
  } catch {
    return []
  }
}

export default async function HomeInsightsTeaser() {
  const insights = await latestInsights()

  return (
    <section className="md:py-20 py-14 px-4 sm:px-6 lg:px-8 bg-white">
      <div className="max-w-7xl mx-auto">
        <Reveal>
          <div className="mb-10 md:mb-16 md:max-w-2xl">
            <span className="text-olive text-sm uppercase tracking-widest font-Montserrat font-semibold">
              Insights
            </span>
            <h2 className="text-3xl md:text-[2.75rem] mt-3 font-bold font-MonaSans leading-[1.1] text-gray-700">
              Ideas and evidence for better people decisions.
            </h2>
          </div>
        </Reveal>

        <Reveal delayMs={10}>
          <div className="flex items-center justify-between gap-2 flex-wrap mb-4">
            <h3 className="text-xl font-bold text-gray-700 font-MonaSans">Latest Releases</h3>
            <Link
              href="/insights"
              className="text-[14px] md:text-[16px] font-semibold text-olive hover:text-olive/80 transition-colors font-Montserrat inline-flex items-center gap-1"
            >
              Explore insights
              <FiArrowRight size={14} aria-hidden="true" />
            </Link>
          </div>
          <div className="h-px bg-gray-200 mb-6" aria-hidden="true" />

          {insights.length === 0 ? (
            <p className="text-gray-500 font-Montserrat py-6">
              New insights are on the way. <Link href="/insights" className="text-olive font-semibold hover:underline">Browse the library →</Link>
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-8">
              {insights.map((insight) => (
                <Link
                  key={insight.id}
                  href={`/insights/${insight.id}`}
                  className="group flex flex-col sm:flex-row sm:items-center gap-4"
                >
                  <ProductThumb
                    title={insight.title}
                    category={insight.category}
                    className="w-full h-44 sm:w-32 sm:h-32"
                  />
                  <div className="min-w-0">
                    <p className="text-base font-bold text-gray-900 font-MonaSans leading-snug mb-1.5 group-hover:text-terracotta transition-colors">
                      {insight.title}
                    </p>
                    {insight.excerpt ? (
                      <p className="text-md text-gray-500 font-Montserrat leading-relaxed mb-2 line-clamp-2">
                        <BoldZanga text={insight.excerpt} />
                      </p>
                    ) : null}
                    {insight.category ? (
                      <p className="text-xs text-gray-400 font-Montserrat">
                        {insight.author ? (
                          <>
                            by{' '}
                            <span className="font-semibold text-gray-600">
                              <BoldZanga text={insight.author} />
                            </span>{' '}
                            in{' '}
                          </>
                        ) : null}
                        <span className="font-semibold text-gray-600">{insight.category}</span>
                      </p>
                    ) : null}
                  </div>
                </Link>
              ))}
            </div>
          )}
        </Reveal>
      </div>
    </section>
  )
}

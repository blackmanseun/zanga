import React from 'react'
import ResourceCard from '@/components/resources/ResourceCard'
import type { RenderGroup } from '@/partners/resourceLayout'

/** A resource section rendered as groups → sub-sections → a grid of cards. */
export default function ResourceGroupedView({
  title,
  intro,
  groups,
}: {
  title: string
  intro: string
  groups: RenderGroup[]
}) {
  const hasAny = groups.some((g) => g.subsections.some((s) => s.resources.length > 0))

  return (
    <div>
      <div className="mb-10 max-w-2xl">
        <h2 className="font-MonaSans text-2xl font-bold text-gray-800">{title}</h2>
        <p className="mt-2 font-Montserrat text-sm leading-relaxed text-gray-500">{intro}</p>
      </div>

      {!hasAny ? (
        <div className="rounded-2xl border border-dashed border-gray-200 bg-white p-8 text-center">
          <p className="mx-auto max-w-md font-Montserrat text-sm text-gray-500">
            No resources are available for your account yet. Once your partner access is approved,
            they’ll appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-12">
          {groups.map((group) => {
            const groupHasCards = group.subsections.some((s) => s.resources.length > 0)
            if (!groupHasCards) return null
            return (
              <section key={group.title}>
                <h3 className="font-MonaSans text-lg font-bold text-gray-900">{group.title}</h3>
                {group.lead ? (
                  <p className="mt-1 max-w-2xl font-Montserrat text-sm leading-relaxed text-gray-500">
                    {group.lead}
                  </p>
                ) : null}

                <div className="mt-5 space-y-8">
                  {group.subsections.map((sub, i) => {
                    if (sub.resources.length === 0) return null
                    return (
                      <div key={sub.title ?? i}>
                        {sub.title ? (
                          <h4 className="mb-4 font-Montserrat text-xs font-semibold uppercase tracking-wider text-terracotta">
                            {sub.title}
                          </h4>
                        ) : null}
                        <div className="grid grid-cols-1 gap-7 md:grid-cols-2">
                          {sub.resources.map((r) => (
                            <ResourceCard key={r.id} resource={r} hidePartnerBadge />
                          ))}
                        </div>
                      </div>
                    )
                  })}
                </div>
              </section>
            )
          })}
        </div>
      )}
    </div>
  )
}

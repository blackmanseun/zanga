'use client'

import React, { useState } from 'react'
import ResourceCard from '@/components/resources/ResourceCard'
import type { RenderGroup } from '@/partners/resourceLayout'

const ALL = '__all__'

function FilterChip({
  label,
  active,
  onClick,
}: {
  label: string
  active: boolean
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`rounded-full border px-4 py-1.5 font-Montserrat text-sm font-medium transition-colors ${
        active
          ? 'border-terracotta bg-terracotta text-white'
          : 'border-gray-200 bg-white text-gray-600 hover:border-terracotta hover:text-terracotta'
      }`}
    >
      {label}
    </button>
  )
}

/** A resource section rendered as groups → sub-sections → a grid of cards, with
 * a section filter so coaches can narrow to just the group they want. */
export default function ResourceGroupedView({
  title,
  intro,
  groups,
}: {
  title: string
  intro: string
  groups: RenderGroup[]
}) {
  // Only groups that actually have cards are shown and offered as filters.
  const visibleGroups = groups.filter((g) =>
    g.subsections.some((s) => s.resources.length > 0),
  )
  const hasAny = visibleGroups.length > 0

  const [active, setActive] = useState<string>(ALL)
  const shown =
    active === ALL ? visibleGroups : visibleGroups.filter((g) => g.title === active)

  return (
    <div>
      <div className="mb-8 max-w-2xl">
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
        <>
          {visibleGroups.length > 1 ? (
            <div className="mb-10 flex flex-wrap gap-2">
              <FilterChip label="All" active={active === ALL} onClick={() => setActive(ALL)} />
              {visibleGroups.map((g) => (
                <FilterChip
                  key={g.title}
                  label={g.filterLabel ?? g.title}
                  active={active === g.title}
                  onClick={() => setActive(g.title)}
                />
              ))}
            </div>
          ) : null}

          <div className="space-y-12">
            {shown.map((group) => (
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
                          <h4 className="mb-4 font-MonaSans text-base font-bold text-terracotta">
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
            ))}
          </div>
        </>
      )}
    </div>
  )
}

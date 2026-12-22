import React from 'react'
import ResourceCard, { type ResourceDoc } from '@/components/resources/ResourceCard'

/** Shared layout for a CMS-backed resource section: intro + a grid of cards. */
export default function ResourceSectionView({
  title,
  intro,
  resources,
}: {
  title: string
  intro: string
  resources: ResourceDoc[]
}) {
  return (
    <div>
      <div className="mb-8 max-w-2xl">
        <h2 className="font-MonaSans text-2xl font-bold text-gray-800">{title}</h2>
        <p className="mt-2 font-Montserrat text-sm leading-relaxed text-gray-500">{intro}</p>
      </div>

      {resources.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-gray-200 bg-white p-8 text-center">
          <p className="mx-auto max-w-md font-Montserrat text-sm text-gray-500">
            No resources are available for your account yet. Once your partner access is approved,
            they’ll appear here.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-7 md:grid-cols-2">
          {resources.map((r) => (
            <ResourceCard key={r.id} resource={r} hidePartnerBadge />
          ))}
        </div>
      )}
    </div>
  )
}

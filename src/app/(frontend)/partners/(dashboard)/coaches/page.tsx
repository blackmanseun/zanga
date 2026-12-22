import React from 'react'
import { redirect } from 'next/navigation'
import { getDashboardPartner } from '@/partners/dashboardData'
import GroupCoaches from '@/components/partners/GroupCoaches'
import type { Coach } from '@/partners/groupActions'

export const metadata = { title: 'Coaches — Partner dashboard' }
export const dynamic = 'force-dynamic'

export default async function PartnerCoachesPage() {
  const { payload, partner } = await getDashboardPartner()

  // Coaches belong to group (academy) accounts only.
  if (partner.accountType !== 'group') {
    redirect('/partners/account')
  }

  const res = await payload.find({
    collection: 'partners',
    where: { group: { equals: partner.id } },
    sort: 'firstName',
    limit: 500,
    depth: 0,
    overrideAccess: true,
  })
  const coaches: Coach[] = res.docs.map((d) => {
    const c = d as unknown as Record<string, unknown>
    return {
      id: String(c.id),
      firstName: (c.firstName as string) ?? '',
      lastName: (c.lastName as string) ?? '',
      email: (c.email as string) ?? '',
      phone: (c.phone as string) ?? '',
      country: (c.country as string) ?? '',
      status: (c.status as string) ?? 'pending',
    }
  })

  return (
    <div>
      <div className="mb-6">
        <h2 className="font-MonaSans text-2xl font-bold text-gray-800">Coaches</h2>
        <p className="mt-1 font-Montserrat text-sm text-gray-500">
          The coaches under {partner.organisationName || 'your organization'}.
        </p>
      </div>

      <GroupCoaches initialCoaches={coaches} />
    </div>
  )
}

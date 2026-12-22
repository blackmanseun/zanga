import React from 'react'
import PartnerDashboardChrome from '@/components/partners/PartnerDashboardChrome'
import { getDashboardPartner } from '@/partners/dashboardData'

// Session is per-request, so never statically cache the dashboard.
export const dynamic = 'force-dynamic'

export default async function PartnerDashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const { partner } = await getDashboardPartner()

  const isGroup = partner.accountType === 'group'
  const adminName = `${partner.firstName ?? ''} ${partner.lastName ?? ''}`.trim()
  const greetingName = isGroup
    ? partner.organisationName || partner.email
    : partner.firstName || partner.email
  const avatarInitial = (
    (isGroup ? partner.organisationName : partner.firstName) ||
    partner.email ||
    '?'
  )
    .charAt(0)
    .toUpperCase()

  return (
    <PartnerDashboardChrome
      name={greetingName}
      avatarInitial={avatarInitial}
      photoUrl={isGroup ? partner.logoUrl : partner.photoUrl}
      status={partner.status ?? 'pending'}
      isGroup={isGroup}
      organisationName={partner.organisationName ?? null}
      adminName={adminName}
      email={partner.email}
    >
      {children}
    </PartnerDashboardChrome>
  )
}

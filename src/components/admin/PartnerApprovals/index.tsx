import type { AdminViewServerProps } from 'payload'
import { DefaultTemplate } from '@payloadcms/next/templates'
import { Gutter } from '@payloadcms/ui'
import React from 'react'
import { ApprovalsTable, type PendingPartner } from './ApprovalsTable'

/**
 * Custom admin view at /admin/partner-approvals: a focused queue of partners
 * awaiting approval, with one-click approve / decline. Registered in
 * payload.config.ts under admin.components.views.
 */
export async function PartnerApprovals({
  i18n,
  initPageResult,
  locale,
  params,
  payload,
  permissions,
  searchParams,
  user,
  visibleEntities,
}: AdminViewServerProps) {
  const { docs } = await payload.find({
    collection: 'partners',
    where: { status: { equals: 'pending' } },
    sort: '-createdAt',
    limit: 200,
    depth: 0,
    overrideAccess: true,
  })

  const rows: PendingPartner[] = docs.map((d) => ({
    id: String(d.id),
    firstName: d.firstName ?? undefined,
    lastName: d.lastName ?? undefined,
    email: d.email,
    phone: d.phone,
    country: d.country,
    source: d.source,
    accountType: d.accountType,
    organisationName: d.organisationName,
    createdAt: d.createdAt,
  }))

  return (
    <DefaultTemplate
      i18n={i18n}
      locale={locale}
      params={params}
      payload={payload}
      permissions={permissions}
      searchParams={searchParams}
      user={user}
      visibleEntities={visibleEntities ?? initPageResult.visibleEntities}
    >
      <Gutter>
        <h1>Partner approvals</h1>
        <p style={{ color: 'var(--theme-elevation-500)', maxWidth: '40rem' }}>
          Partners who have signed up and are waiting to be let in. Approving one
          sends them a login email; declining suspends the account.
        </p>
        <ApprovalsTable rows={rows} />
      </Gutter>
    </DefaultTemplate>
  )
}

export default PartnerApprovals

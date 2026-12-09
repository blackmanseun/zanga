import type { AdminViewServerProps } from 'payload'
import { DefaultTemplate } from '@payloadcms/next/templates'
import { Gutter } from '@payloadcms/ui'
import React from 'react'
import AddPartnerForm, { type GroupOption } from './AddPartnerForm'

/**
 * Custom admin view at /admin/add-partner: create a single individual partner,
 * approved, with no password (an activation email lets them set it) and an
 * optional link to an organization. Account type is always individual —
 * organizations are created via their own flow. Registered in payload.config.ts.
 */
export async function AddPartner({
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
    where: { accountType: { equals: 'group' } },
    sort: 'label',
    limit: 500,
    depth: 0,
    overrideAccess: true,
  })

  const groups: GroupOption[] = docs.map((d) => ({
    id: String(d.id),
    name: (d.label as string) || (d.organisationName as string) || d.email,
    email: d.email,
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
        <h1>Add partner</h1>
        <p style={{ color: 'var(--theme-elevation-500)', maxWidth: '40rem' }}>
          Creates an individual partner (approved) and emails a one-time link to set their password. Optionally
          link them to an organization.
        </p>
        <AddPartnerForm groups={groups} />
      </Gutter>
    </DefaultTemplate>
  )
}

export default AddPartner

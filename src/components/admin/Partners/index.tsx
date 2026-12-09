import type { AdminViewServerProps } from 'payload'
import { DefaultTemplate } from '@payloadcms/next/templates'
import { Gutter } from '@payloadcms/ui'
import React from 'react'
import PartnersTable, { type PartnerRow } from './PartnersTable'
import type { GroupOption } from '@/components/admin/shared/PartnerEditPanel'
import ExportCsvButton from '@/components/admin/shared/ExportCsvButton'

/**
 * Custom admin view at /admin/partners-list: the list of individual partners
 * with a clean edit panel and enable/disable. Organizations (group accounts)
 * live in the separate "Organizations" view.
 * Registered in payload.config.ts under admin.components.views.
 */
export async function PartnersManage({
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
    where: { accountType: { equals: 'individual' } },
    sort: 'label',
    limit: 1000,
    depth: 1,
    overrideAccess: true,
  })

  const rows: PartnerRow[] = docs.map((d) => {
    const group = (d as { group?: unknown }).group
    const orgName =
      group && typeof group === 'object'
        ? ((group as { organisationName?: string; label?: string; email?: string }).organisationName ||
          (group as { label?: string }).label ||
          (group as { email?: string }).email ||
          null)
        : null
    return {
      id: String(d.id),
      name: (d.label as string) || [d.firstName, d.lastName].filter(Boolean).join(' ') || d.email,
      email: d.email,
      status: d.status,
      orgName,
    }
  })

  // Organizations for the edit panel's "Organization" dropdown.
  const groupsRes = await payload.find({
    collection: 'partners',
    where: { accountType: { equals: 'group' } },
    sort: 'label',
    limit: 500,
    depth: 0,
    overrideAccess: true,
  })
  const groups: GroupOption[] = groupsRes.docs.map((g) => ({
    id: String(g.id),
    name: (g.label as string) || (g.organisationName as string) || g.email,
    email: g.email,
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
        <h1>Partners</h1>
        <p style={{ color: 'var(--theme-elevation-500)', maxWidth: '40rem' }}>
          Individual partners. Enable or disable a partner, or open one to edit their details and
          organization link. Organizations are managed in the “Organizations” view.
        </p>
        <div style={{ marginTop: '1rem' }}>
          <ExportCsvButton kind="partners" label="Export partners" />
        </div>
        <PartnersTable rows={rows} groups={groups} />
      </Gutter>
    </DefaultTemplate>
  )
}

export default PartnersManage

import type { AdminViewServerProps } from 'payload'
import { DefaultTemplate } from '@payloadcms/next/templates'
import { Gutter } from '@payloadcms/ui'
import React from 'react'
import OrganizationsTable, { type OrgRow } from './OrganizationsTable'
import ExportCsvButton from '@/components/admin/shared/ExportCsvButton'

/**
 * Custom admin view at /admin/organizations: the list of organization (group)
 * accounts, each expandable to its coaches, with enable/disable and edit.
 * Registered in payload.config.ts under admin.components.views.
 */
export async function Organizations({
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

  // Count coaches per organization in one query.
  const counts = new Map<string, number>()
  const coaches = await payload.find({
    collection: 'partners',
    where: { and: [{ accountType: { equals: 'individual' } }, { group: { exists: true } }] },
    limit: 5000,
    depth: 0,
    overrideAccess: true,
  })
  for (const c of coaches.docs as { group?: string | { id: string } | null }[]) {
    const gid = typeof c.group === 'object' ? c.group?.id : c.group
    if (gid) counts.set(String(gid), (counts.get(String(gid)) || 0) + 1)
  }

  const rows: OrgRow[] = docs.map((d) => ({
    id: String(d.id),
    name: (d.label as string) || (d.organisationName as string) || d.email,
    email: d.email,
    status: d.status,
    coachCount: counts.get(String(d.id)) || 0,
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
        <h1>Organizations</h1>
        <p style={{ color: 'var(--theme-elevation-500)', maxWidth: '40rem' }}>
          Group accounts and the coaches under each. Expand a row to see its coaches; enable or disable an
          organization or a coach, or open one to edit.
        </p>
        <div style={{ marginTop: '1rem' }}>
          <ExportCsvButton kind="organizations" label="Export organizations" />
        </div>
        <OrganizationsTable rows={rows} />
      </Gutter>
    </DefaultTemplate>
  )
}

export default Organizations

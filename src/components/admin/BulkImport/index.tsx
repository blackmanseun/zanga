import type { AdminViewServerProps } from 'payload'
import { DefaultTemplate } from '@payloadcms/next/templates'
import { Gutter } from '@payloadcms/ui'
import React from 'react'
import BulkImportForm, { type GroupOption } from './BulkImportForm'

/**
 * Custom admin view at /admin/bulk-import: add an organization (group) account
 * and bulk-import its coaches from a CSV, both approved and emailed an activation
 * link. Registered in payload.config.ts under admin.components.views.
 */
export async function BulkImport({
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
    sort: 'organisationName',
    limit: 500,
    depth: 0,
    overrideAccess: true,
  })

  const groups: GroupOption[] = docs.map((d) => ({
    id: String(d.id),
    name: (d.organisationName as string) || d.email,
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
        <h1>Bulk import</h1>
        <p style={{ color: 'var(--theme-elevation-500)', maxWidth: '40rem' }}>
          Add an organization and import its coaches from a CSV. Accounts are created approved and emailed a
          one-time link to set their password.
        </p>
        <BulkImportForm groups={groups} />
      </Gutter>
    </DefaultTemplate>
  )
}

export default BulkImport

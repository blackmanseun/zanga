import type { AdminViewServerProps } from 'payload'
import { DefaultTemplate } from '@payloadcms/next/templates'
import { Gutter } from '@payloadcms/ui'
import React from 'react'
import { CatalogueTable, type CatalogueProduct } from './CatalogueTable'

/**
 * Catalogue manager: a bespoke products + per-currency-price table styled to
 * match the Partner approvals view (search, access/status filters, bulk
 * show/hide, per-row status toggle, Edit, pagination). Full editing still opens
 * the standard Products collection editor. Registered in payload.config.ts.
 */
export async function Catalogue({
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
  const result = await payload
    .find({
      collection: 'products',
      limit: 500,
      depth: 0,
      sort: '-createdAt',
      overrideAccess: true,
    })
    .catch(() => ({ docs: [] as Record<string, unknown>[] }))

  const rows: CatalogueProduct[] = (result.docs as Record<string, unknown>[]).map((d) => ({
    id: String(d.id),
    title: (d.title as string) ?? '(untitled)',
    accessLevel: (d.accessLevel as string) ?? 'public',
    active: Boolean(d.active),
    prices: Array.isArray(d.prices)
      ? (d.prices as { currency?: string; amount?: number }[]).map((p) => ({
          currency: p.currency ?? '',
          amount: Number(p.amount ?? 0),
        }))
      : [],
    createdAt: d.createdAt as string | undefined,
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
        <h1>Catalogue manager</h1>
        <p style={{ color: 'var(--theme-elevation-500)', maxWidth: '44rem' }}>
          Manage shop products and their per-currency prices. Toggle a product’s
          status to show or hide it in the shop; open a product to edit its
          details, prices and file.
        </p>
        <CatalogueTable rows={rows} />
      </Gutter>
    </DefaultTemplate>
  )
}

export default Catalogue

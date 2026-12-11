import React from 'react'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { headers as nextHeaders } from 'next/headers'
import { getPayload } from 'payload'
import config from '@payload-config'
import PartnerLogoutButton from '@/components/partners/PartnerLogoutButton'
import PartnerProfileForm, { type PartnerProfile } from '@/components/partners/PartnerProfileForm'
import PartnerAvatarUploader from '@/components/partners/PartnerAvatarUploader'
import PartnerPasswordForm from '@/components/partners/PartnerPasswordForm'
import PartnerOrders from '@/components/partners/PartnerOrders'
import GroupLogoUploader from '@/components/partners/GroupLogoUploader'
import GroupCoaches from '@/components/partners/GroupCoaches'
import ResourceCard, { type ResourceDoc } from '@/components/resources/ResourceCard'
import ShopProductCard from '@/components/shop/ShopProductCard'
import { richTextExcerpt } from '@/components/shop/richTextExcerpt'
import type { PriceRow, ShopProduct } from '@/components/shop/shopTypes'
import type { Coach } from '@/partners/groupActions'

const RESOURCE_PREVIEW_LIMIT = 4
const PRODUCT_PREVIEW_LIMIT = 3

export const metadata = { title: 'Partner account — Zanga' }

// Session is per-request, so never statically cache this page.
export const dynamic = 'force-dynamic'

export default async function PartnerAccountPage() {
  const payload = await getPayload({ config })
  const { user } = await payload.auth({ headers: await nextHeaders() })

  if (!user || user.collection !== 'partners') {
    redirect('/partners/login')
  }

  const partner = user as {
    id: string
    firstName?: string
    lastName?: string
    email: string
    phone?: string | null
    address?: string | null
    city?: string | null
    country?: string | null
    photoUrl?: string | null
    status?: string
    accountType?: string
    organisationName?: string | null
    logoUrl?: string | null
  }

  const isGroup = partner.accountType === 'group'
  const avatarInitial = (partner.firstName || partner.email || '?').charAt(0).toUpperCase()

  // If this individual is a coach under a group, load that group's identity so we
  // can show it on their dashboard.
  let memberGroup: { organisationName: string; logoUrl: string | null } | null = null
  const groupRef = (user as { group?: unknown }).group
  if (!isGroup && groupRef) {
    const groupId = typeof groupRef === 'string' ? groupRef : (groupRef as { id?: string })?.id
    if (groupId) {
      try {
        const g = (await payload.findByID({
          collection: 'partners',
          id: groupId,
          depth: 0,
          overrideAccess: true,
        })) as unknown as Record<string, unknown>
        memberGroup = {
          organisationName:
            (g.organisationName as string) || (g.label as string) || 'your organization',
          logoUrl: (g.logoUrl as string) ?? null,
        }
      } catch {
        // Group may be unavailable (deleted/suspended) — just omit the card.
      }
    }
  }

  // Load this organization's coaches (approved group accounts manage them below).
  let coaches: Coach[] = []
  if (isGroup) {
    const res = await payload.find({
      collection: 'partners',
      where: { group: { equals: partner.id } },
      sort: 'firstName',
      limit: 500,
      depth: 0,
      overrideAccess: true,
    })
    coaches = res.docs.map((d) => {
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
  }

  // A short preview of the partner's resources, gated by their own access. The
  // full list lives at /resources ("View all").
  const resourcesRes = await payload
    .find({
      collection: 'resources',
      overrideAccess: false,
      user,
      depth: 1,
      limit: RESOURCE_PREVIEW_LIMIT,
      sort: '-createdAt',
    })
    .catch(() => ({ docs: [] as unknown[] }))
  const previewResources = (resourcesRes.docs as unknown[] as ResourceDoc[]).map((r) => ({
    ...r,
    id: String(r.id),
  }))

  // A short preview of the shop, gated by the partner's access. Full list at /shop.
  const productsRes = await payload
    .find({
      collection: 'products',
      overrideAccess: false,
      user,
      where: { active: { equals: true } },
      depth: 0,
      limit: PRODUCT_PREVIEW_LIMIT,
      sort: '-createdAt',
    })
    .catch(() => ({ docs: [] as unknown[] }))
  const previewProducts: ShopProduct[] = (
    productsRes.docs as unknown[] as Array<{
      id: string
      title: string
      description?: unknown
      accessLevel?: string
      category?: string
      prices?: PriceRow[]
    }>
  ).map((p) => ({
    id: String(p.id),
    title: p.title,
    excerpt: richTextExcerpt(p.description),
    accessLevel: p.accessLevel || 'public',
    category: p.category || null,
    prices: Array.isArray(p.prices) ? p.prices : [],
  }))

  const profile: PartnerProfile = {
    firstName: partner.firstName ?? '',
    lastName: partner.lastName ?? '',
    email: partner.email,
    phone: partner.phone ?? '',
    address: partner.address ?? '',
    city: partner.city ?? '',
    country: partner.country ?? '',
  }

  return (
    <section className="min-h-[70vh] px-4 py-14 sm:px-6 lg:px-8" style={{ backgroundColor: 'rgb(250, 248, 246)' }}>
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <div className="mb-10">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="font-MonaSans text-3xl font-bold text-gray-800">
                Welcome
                {isGroup
                  ? partner.organisationName
                    ? `, ${partner.organisationName}`
                    : ''
                  : partner.firstName
                    ? `, ${partner.firstName}`
                    : ''}
              </h1>
              {partner.status === 'approved' && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-olive/10 px-3 py-1 font-Montserrat text-xs font-semibold text-olive-dark">
                  <span className="h-1.5 w-1.5 rounded-full bg-olive-dark" />
                  Approved partner
                </span>
              )}
            </div>
            <PartnerLogoutButton />
          </div>
          {/* Personal photo — individuals only; organizations use their logo (below). */}
          {!isGroup && (
            <div className="mt-6">
              <PartnerAvatarUploader initialUrl={partner.photoUrl ?? ''} fallbackInitial={avatarInitial} />
            </div>
          )}
        </div>

        {/* Group membership (coaches — an individual linked to a group) */}
        {memberGroup && (
          <div className="mb-8 flex items-center gap-4 rounded-2xl border border-gray-200 bg-white p-5 sm:p-6">
            {memberGroup.logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={memberGroup.logoUrl}
                alt=""
                className="h-12 w-12 shrink-0 rounded-full border border-gray-100 bg-white object-contain"
              />
            ) : (
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-terracotta font-MonaSans text-base font-bold text-white">
                {memberGroup.organisationName
                  .split(/\s+/)
                  .filter(Boolean)
                  .map((s) => s[0])
                  .slice(0, 2)
                  .join('')
                  .toUpperCase()}
              </span>
            )}
            <div className="min-w-0">
              <p className="font-Montserrat text-xs font-semibold uppercase tracking-wide text-gray-400">
                Part of
              </p>
              <p className="truncate font-MonaSans text-lg font-semibold text-gray-800">
                {memberGroup.organisationName}
              </p>
            </div>
          </div>
        )}

        {/* Organization (group accounts only) */}
        {isGroup && (
          <div className="mb-8 rounded-2xl border border-gray-200 bg-white p-6 sm:p-8">
            <h2 className="font-MonaSans text-lg font-semibold text-gray-800">Your organization</h2>
            <p className="mb-5 font-Montserrat text-sm text-gray-500">
              {partner.organisationName || 'Your organization'} — add your logo and manage your coaches below.
            </p>
            <GroupLogoUploader
              initialUrl={partner.logoUrl ?? ''}
              organisationName={partner.organisationName ?? partner.email}
            />
          </div>
        )}

        {/* Partner resources — a preview, with a link to the full library */}
        <div className="mb-8">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="font-MonaSans text-lg font-semibold text-gray-800">Partner resources</h2>
            <Link
              href="/resources"
              className="font-Montserrat text-sm font-semibold text-terracotta hover:underline"
            >
              View all →
            </Link>
          </div>
          {previewResources.length > 0 ? (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {previewResources.map((r) => (
                <ResourceCard key={r.id} resource={r} />
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-gray-200 bg-white p-8 text-center">
              <p className="font-Montserrat text-sm text-gray-500">
                No resources available yet — check back soon.
              </p>
            </div>
          )}
        </div>

        {/* Shop — a preview of the catalogue, with a link to the full shop */}
        <div className="mb-8">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="font-MonaSans text-lg font-semibold text-gray-800">Shop</h2>
            <Link
              href="/shop"
              className="font-Montserrat text-sm font-semibold text-terracotta hover:underline"
            >
              View all →
            </Link>
          </div>
          {previewProducts.length > 0 ? (
            <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3">
              {previewProducts.map((p) => (
                <ShopProductCard key={p.id} product={p} />
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-gray-200 bg-white p-8 text-center">
              <p className="font-Montserrat text-sm text-gray-500">
                No products available yet — check back soon.
              </p>
            </div>
          )}
        </div>

        {/* Coaches (group accounts only) */}
        {isGroup && <GroupCoaches initialCoaches={coaches} />}

        {/* Editable profile */}
        <div className={isGroup ? 'mt-6' : undefined}>
          <PartnerProfileForm initial={profile} />
        </div>

        {/* Password */}
        <div className="mt-6">
          <PartnerPasswordForm />
        </div>

        {/* Orders — the partner's real purchases, with per-file download links */}
        <PartnerOrders partnerId={partner.id} />

        <p className="mt-10 text-center font-Montserrat text-sm text-gray-400">
          Need help? Email{' '}
          <a href="mailto:partners@zangametrics.com" className="font-semibold text-gray-500 hover:text-terracotta">
            partners@zangametrics.com
          </a>
        </p>
      </div>
    </section>
  )
}


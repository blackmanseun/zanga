import React from 'react'
import Link from 'next/link'
import { getDashboardPartner } from '@/partners/dashboardData'
import type { Coach } from '@/partners/groupActions'
import PortalTour, { TakeTourButton } from '@/components/partners/PortalTour'
import { RESOURCE_SECTIONS } from '@/partners/resourceSections'
import { SectionGlyph } from '@/components/partners/ResourceSectionIcons'

export const metadata = { title: 'Partner dashboard — Zanga' }
export const dynamic = 'force-dynamic'

const COACH_PREVIEW_LIMIT = 5

const COACH_STATUS: Record<string, { label: string; dot: string; text: string; bg: string }> = {
  approved: { label: 'Approved', dot: 'bg-green-500', text: 'text-green-700', bg: 'bg-green-50' },
  pending: { label: 'Pending', dot: 'bg-amber-500', text: 'text-amber-700', bg: 'bg-amber-50' },
  suspended: { label: 'Suspended', dot: 'bg-red-500', text: 'text-red-700', bg: 'bg-red-50' },
}

const QUICK_ACTIONS: { href: string; title: string; desc: string; icon: React.ReactNode }[] = [
  {
    href: '/partners/shop',
    title: 'Browse the shop',
    desc: 'Explore tools and assessments available to you.',
    icon: (
      <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M6 7h12l-1 13H7L6 7z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 7V5a3 3 0 016 0v2" />
      </svg>
    ),
  },
  {
    href: '/partners/orders',
    title: 'Your orders',
    desc: 'Review purchases and download your files.',
    icon: (
      <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M4 4h16v16l-2.5-1.5L15 20l-3-1.5L9 20l-2.5-1.5L4 20V4z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M8 9h8M8 13h5" />
      </svg>
    ),
  },
]

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .map((s) => s[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()
}

export default async function PartnerOverviewPage() {
  const { payload, user, partner } = await getDashboardPartner()
  const isGroup = partner.accountType === 'group'
  const greetingName = isGroup ? partner.organisationName || '' : partner.firstName || ''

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

  // A short preview of the organization's coaches (group accounts manage the full
  // list on the Coaches tab).
  let coaches: Coach[] = []
  let coachCount = 0
  if (isGroup) {
    const res = await payload.find({
      collection: 'partners',
      where: { group: { equals: partner.id } },
      sort: 'firstName',
      limit: COACH_PREVIEW_LIMIT,
      depth: 0,
      overrideAccess: true,
    })
    coachCount = res.totalDocs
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

  return (
    <div className="space-y-8">
      {/* First-time guided tour (auto-runs once; replayable via the button below) */}
      <PortalTour />

      {/* Welcome — what the portal is for and what you'll find */}
      <div className="relative overflow-hidden rounded-2xl border border-gray-200 bg-white p-6 sm:p-8">
        {/* Light decorative bubbles on the right, echoing the resource covers */}
        <span
          aria-hidden
          className="pointer-events-none absolute -bottom-24 -right-16 h-72 w-72 rounded-full bg-terracotta/[0.07]"
        />
        <span
          aria-hidden
          className="pointer-events-none absolute -top-12 right-48 h-28 w-28 rounded-full bg-terracotta/[0.06]"
        />
        <div className="relative flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-2xl">
            <p className="font-Montserrat text-sm font-semibold text-terracotta">
              Welcome{greetingName ? `, ${greetingName}` : ''}
            </p>
            <h2 className="mt-1 font-MonaSans text-2xl font-bold leading-tight text-gray-800">
              Bring deeper insight to every client,
              <br className="hidden md:block"/>
              and the support to win your next one.
            </h2>
            <p className="mt-3 font-Montserrat text-sm leading-relaxed text-gray-500">
              Congratulations on becoming a certified Zanga coach. This portal brings together the
              resources you need to deliver, sell and grow your coaching practice with Zanga.
            </p>
            <p className="mt-3 font-Montserrat text-sm leading-relaxed text-gray-500">
              You will find guides for preparing and running debriefs, templates for setting up a
              360, and materials to help you introduce our products to new clients. Every resource
              uses the same Zanga Competency Framework and cultural dimensions you trained on, so
              your client conversations stay consistent with what their reports show.
            </p>
          </div>
          <TakeTourButton />
        </div>
        <p className="relative mt-4 font-Montserrat text-sm text-gray-400">
          New here? Take the quick tour to see where everything lives, then explore at your own pace.
        </p>
      </div>

      {/* Explore the portal — the four resource sections */}
      <div>
        <h3 className="mb-4 font-MonaSans text-lg font-semibold text-gray-800">
          Explore the portal
        </h3>
        <div
          data-tour="tour-explore"
          className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3"
        >
          {RESOURCE_SECTIONS.map((s) => (
            <Link
              key={s.slug}
              href={s.href}
              className="group flex items-start gap-4 rounded-2xl border border-gray-200 bg-white p-6 text-left transition-colors hover:border-terracotta/40 hover:bg-terracotta/5"
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-terracotta/10 text-terracotta">
                <SectionGlyph slug={s.slug} className="h-5 w-5" />
              </span>
              <span className="min-w-0">
                <span className="flex items-center gap-1.5 font-MonaSans text-base font-semibold text-gray-800">
                  {s.cardTitle}
                  <span className="text-terracotta transition-transform group-hover:translate-x-0.5">
                    →
                  </span>
                </span>
                <span className="mt-1 block font-Montserrat text-sm leading-relaxed text-gray-500">
                  {s.signpost}
                </span>
              </span>
            </Link>
          ))}
          {QUICK_ACTIONS.map((a) => (
            <Link
              key={a.href}
              href={a.href}
              className="group flex items-start gap-4 rounded-2xl border border-gray-200 bg-white p-6 text-left transition-colors hover:border-terracotta/40 hover:bg-terracotta/5"
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-terracotta/10 text-terracotta">
                {a.icon}
              </span>
              <span className="min-w-0">
                <span className="flex items-center gap-1.5 font-MonaSans text-base font-semibold text-gray-800">
                  {a.title}
                  <span className="text-terracotta transition-transform group-hover:translate-x-0.5">
                    →
                  </span>
                </span>
                <span className="mt-1 block font-Montserrat text-sm leading-relaxed text-gray-500">
                  {a.desc}
                </span>
              </span>
            </Link>
          ))}
        </div>
      </div>

      {/* Organization (group accounts) */}
      {isGroup && partner.organisationName && (
        <div className="flex items-center gap-4 rounded-2xl border border-gray-200 bg-white p-5 sm:p-6">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-terracotta font-MonaSans text-base font-bold text-white">
            {initials(partner.organisationName)}
          </span>
          <div className="min-w-0">
            <p className="font-Montserrat text-xs font-semibold uppercase tracking-wide text-gray-400">
              Your organization
            </p>
            <p className="truncate font-MonaSans text-lg font-semibold text-gray-800">
              {partner.organisationName}
            </p>
          </div>
        </div>
      )}

      {/* Group membership (coaches linked to a group) */}
      {memberGroup && (
        <div className="flex items-center gap-4 rounded-2xl border border-gray-200 bg-white p-5 sm:p-6">
          {memberGroup.logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={memberGroup.logoUrl}
              alt=""
              className="h-12 w-12 shrink-0 rounded-full border border-gray-100 bg-white object-contain"
            />
          ) : (
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-terracotta font-MonaSans text-base font-bold text-white">
              {initials(memberGroup.organisationName)}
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

      {/* Coaches preview (group accounts) */}
      {isGroup && (
        <div className="rounded-2xl border border-gray-200 bg-white p-6 sm:p-8">
          <div className="mb-5 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <h3 className="font-MonaSans text-lg font-semibold text-gray-800">Coaches</h3>
              <p className="mt-1 font-Montserrat text-sm text-gray-500">
                {coachCount === 0
                  ? 'No coaches yet.'
                  : `${coachCount} coach${coachCount === 1 ? '' : 'es'} under your organization.`}
              </p>
            </div>
            <Link
              href="/partners/coaches"
              className="shrink-0 rounded-full bg-terracotta px-4 py-2 font-Montserrat text-xs font-semibold text-white transition-colors hover:bg-terracotta/90"
            >
              Manage coaches →
            </Link>
          </div>

          {coaches.length > 0 ? (
            <ul className="divide-y divide-gray-100">
              {coaches.map((c) => {
                const coachName = `${c.firstName} ${c.lastName}`.trim() || c.email
                const s = COACH_STATUS[c.status] ?? COACH_STATUS.pending
                return (
                  <li key={c.id} className="flex items-center gap-3 py-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-terracotta/10 font-MonaSans text-xs font-bold text-terracotta">
                      {initials(coachName)}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-Montserrat text-sm font-semibold text-gray-800">
                        {coachName}
                      </p>
                      <p className="truncate font-Montserrat text-xs text-gray-500">{c.email}</p>
                    </div>
                    <span
                      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 font-Montserrat text-xs font-semibold ${s.bg} ${s.text}`}
                    >
                      <span className={`h-1.5 w-1.5 rounded-full ${s.dot}`} />
                      {s.label}
                    </span>
                  </li>
                )
              })}
            </ul>
          ) : (
            <div className="rounded-xl border border-dashed border-gray-200 p-6 text-center">
              <p className="font-Montserrat text-sm text-gray-500">
                You haven’t added any coaches yet.
              </p>
            </div>
          )}

          {coachCount > coaches.length && (
            <p className="mt-4 text-center font-Montserrat text-xs text-gray-400">
              Showing {coaches.length} of {coachCount}.
            </p>
          )}
        </div>
      )}

    </div>
  )
}

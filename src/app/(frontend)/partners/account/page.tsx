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
import PartnerOrdersPreview from '@/components/partners/PartnerOrdersPreview'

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
    firstName?: string
    lastName?: string
    email: string
    phone?: string | null
    address?: string | null
    city?: string | null
    country?: string | null
    photoUrl?: string | null
    status?: string
  }

  const avatarInitial = (partner.firstName || partner.email || '?').charAt(0).toUpperCase()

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
                Welcome{partner.firstName ? `, ${partner.firstName}` : ''}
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
          <div className="mt-6">
            <PartnerAvatarUploader initialUrl={partner.photoUrl ?? ''} fallbackInitial={avatarInitial} />
          </div>
        </div>

        {/* Quick actions */}
        <div className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-2">
          <ActionTile
            href="/resources"
            title="Partner resources"
            description="Browse guides, playbooks and tools available to partners."
            cta="Open resources"
          />
          <ActionTile
            href="/shop"
            title="Shop"
            description="Buy assessments and digital products at partner pricing."
            cta="Visit the shop"
          />
        </div>

        {/* Editable profile */}
        <PartnerProfileForm initial={profile} />

        {/* Password */}
        <div className="mt-6">
          <PartnerPasswordForm />
        </div>

        {/* Orders — preview until shop payments go live */}
        <PartnerOrdersPreview />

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

function ActionTile({
  href,
  title,
  description,
  cta,
}: {
  href: string
  title: string
  description: string
  cta: string
}) {
  return (
    <Link
      href={href}
      className="group flex flex-col justify-between rounded-2xl border border-gray-200 bg-white p-6 transition-all hover:border-terracotta hover:shadow-sm"
    >
      <div>
        <h3 className="font-MonaSans text-lg font-bold text-gray-900">{title}</h3>
        <p className="mt-1.5 font-Montserrat text-sm leading-relaxed text-gray-500">{description}</p>
      </div>
      <span className="mt-4 inline-flex items-center gap-1 font-Montserrat text-sm font-semibold text-terracotta">
        {cta}
        <span className="transition-transform group-hover:translate-x-0.5">→</span>
      </span>
    </Link>
  )
}

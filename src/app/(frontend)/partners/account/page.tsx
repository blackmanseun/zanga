import React from 'react'
import { redirect } from 'next/navigation'
import { headers as nextHeaders } from 'next/headers'
import { getPayload } from 'payload'
import config from '@payload-config'
import PartnerLogoutButton from '@/components/partners/PartnerLogoutButton'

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
    country?: string | null
  }

  const rows: [string, string | undefined | null][] = [
    ['Name', [partner.firstName, partner.lastName].filter(Boolean).join(' ')],
    ['Email', partner.email],
    ['Phone', partner.phone],
    ['Country', partner.country],
  ]

  return (
    <section className="min-h-[70vh] px-4 py-16" style={{ backgroundColor: 'rgb(250, 248, 246)' }}>
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-2xl font-bold text-gray-800 font-MonaSans">
            Welcome{partner.firstName ? `, ${partner.firstName}` : ''}
          </h1>
          <PartnerLogoutButton />
        </div>

        <div className="bg-white border border-gray-200 rounded-2xl p-8">
          <h2 className="text-lg font-semibold text-gray-800 font-MonaSans mb-5">Your details</h2>
          <dl className="space-y-4">
            {rows.map(([label, value]) => (
              <div key={label} className="flex flex-col sm:flex-row sm:gap-6">
                <dt className="w-40 shrink-0 text-sm font-semibold text-gray-500 font-Montserrat">{label}</dt>
                <dd className="text-sm text-gray-800 font-Montserrat">{value || '—'}</dd>
              </div>
            ))}
          </dl>
        </div>

        <p className="text-gray-500 text-sm font-Montserrat mt-6">
          Partner resources and the shop will appear here as they come online.
        </p>
      </div>
    </section>
  )
}
